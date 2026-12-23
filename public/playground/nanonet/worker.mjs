// Runs NanoNet in Pyodide, off the page's main thread.
//
// Page -> worker: { type: 'run', demo, config, drawInterval, control }
//   control is an optional SharedArrayBuffer (Int32 slots below) that the page
//   writes to pause, step, stop, or slow down training while Python is busy.
// Worker -> page: { type: 'status', text } while loading, then { type: 'ready' };
//   { type: 'frame', kind, values, arrays } for each playground.send() call;
//   { type: 'done' } or { type: 'error', message } when a run ends.
//
// The page starts this file from a blob: URL (see use-nanonet-worker.ts), so
// every path here is made absolute: relative URLs do not resolve in a blob.
const ORIGIN = self.location.origin
const PYODIDE = ORIGIN + '/playground/pyodide/'
const BASE = ORIGIN + '/playground/nanonet/'
const PYTHON_FILES = [
  'playground.py',
  'nanonet/__init__.py',
  'nanonet/autograd.py',
  'nanonet/model.py',
  'nanonet/optim.py',
  'nanonet/manual.py',
]
const HOME = '/home/pyodide/'

// Control slots: [0] state, [1] delay per step in ms, [2] unused, [3] sleep slot.
const RUN = 0
const PAUSE = 1
const STOP = 2
const STEP = 3
// What control() and after_draw() tell Python (see playground.py).
const PY_STOP = 0
const PY_CONTINUE = 1
const PY_DRAW = 2

let control = null
let drawInterval = 50
let lastDraw = 0
let frame = null

const state = () => (control ? Atomics.load(control, 0) : RUN)

// Called by Python after every training step.
function controlStep() {
  const current = state()
  if (current === STOP) return PY_STOP
  // Paused or single-stepping: draw this exact step, then wait in after_draw.
  if (current === PAUSE || current === STEP) return PY_DRAW
  const delay = control ? Atomics.load(control, 1) : 0
  if (delay > 0) Atomics.wait(control, 3, 0, delay)
  return performance.now() - lastDraw >= drawInterval ? PY_DRAW : PY_CONTINUE
}

// Called by Python right after it has drawn a frame; blocks while paused.
function afterDraw() {
  lastDraw = performance.now()
  let current = state()
  if (current === STEP) {
    // That was the single step the visitor asked for: pause again.
    Atomics.store(control, 0, PAUSE)
    current = PAUSE
  }
  while (current === PAUSE) {
    Atomics.wait(control, 0, PAUSE)
    current = state()
  }
  return current === STOP ? PY_STOP : PY_CONTINUE
}

function begin(kind) {
  frame = { kind, values: {}, arrays: {} }
}

function addValue(name, value) {
  frame.values[name] = value
}

function addArray(name, proxy) {
  const buffer = proxy.getBuffer('f32')
  frame.arrays[name] = { data: buffer.data.slice(), shape: Array.from(buffer.shape) }
  buffer.release()
  proxy.destroy()
}

function end() {
  const transfer = Object.values(frame.arrays).map((array) => array.data.buffer)
  self.postMessage({ type: 'frame', ...frame }, transfer)
  frame = null
}

async function fetchOk(path) {
  const response = await fetch(BASE + path)
  if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`)
  return response
}

const scripts = {}
async function script(demo) {
  scripts[demo] ??= await (await fetchOk(`python/demo_${demo}.py`)).text()
  return scripts[demo]
}

let mnistLoaded = false

const ready = (async () => {
  self.postMessage({ type: 'status', text: 'Loading Python' })
  const { loadPyodide } = await import(PYODIDE + 'pyodide.mjs')
  const pyodide = await loadPyodide({ indexURL: PYODIDE })
  self.postMessage({ type: 'status', text: 'Loading NumPy' })
  await pyodide.loadPackage('numpy')
  self.postMessage({ type: 'status', text: 'Loading NanoNet' })
  pyodide.FS.mkdirTree(HOME + 'nanonet')
  for (const file of PYTHON_FILES) {
    pyodide.FS.writeFile(HOME + file, await (await fetchOk('python/' + file)).text())
  }
  pyodide.registerJsModule('playground_js', {
    control: controlStep,
    after_draw: afterDraw,
    begin,
    add_value: addValue,
    add_array: addArray,
    end,
  })
  self.postMessage({ type: 'ready' })
  return pyodide
})().catch((error) => {
  self.postMessage({ type: 'error', message: String(error?.message ?? error) })
  throw error
})

self.onmessage = async ({ data }) => {
  if (data.type !== 'run') return
  let pyodide
  try {
    pyodide = await ready
  } catch {
    return
  }
  control = data.control ? new Int32Array(data.control) : null
  drawInterval = data.drawInterval ?? 50
  lastDraw = 0

  let namespace
  try {
    if (data.demo === 'mnist' && !mnistLoaded) {
      self.postMessage({ type: 'status', text: 'Loading MNIST digits' })
      const bytes = await (await fetchOk('mnist-subset.npz')).arrayBuffer()
      pyodide.FS.writeFile(HOME + 'mnist-subset.npz', new Uint8Array(bytes))
      mnistLoaded = true
    }
    const code = await script(data.demo)
    namespace = pyodide.globals.get('dict')()
    namespace.set('config', pyodide.toPy(data.config))
    self.postMessage({ type: 'status', text: 'Training' })
    pyodide.runPython(code, { globals: namespace })
    self.postMessage({ type: 'done' })
  } catch (error) {
    self.postMessage({ type: 'error', message: String(error?.message ?? error) })
  } finally {
    namespace?.destroy()
  }
}
