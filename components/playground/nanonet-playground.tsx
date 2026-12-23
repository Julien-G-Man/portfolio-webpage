'use client'

import Link from 'next/link'
import { ArrowLeft, Pause, Play, Smartphone, SkipForward, Square } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { CodePanel } from './code-panel'
import { LossChart, type HistoryPoint } from './loss-chart'
import { useNanoNetWorker, type Demo, type Frame } from './use-nanonet-worker'
import { NetworkView, type NetworkParams } from './network-view'
import { BoundaryPlot, DigitPredictions, NeuronGrid } from './visuals'

type Option<T> = { value: T; label: string }

const DATASETS: Option<string>[] = [
  { value: 'moons', label: 'Moons' },
  { value: 'circle', label: 'Circle' },
  { value: 'xor', label: 'XOR' },
  { value: 'spiral', label: 'Spiral' },
]

/** Per-demo settings, speeds (ms of pause per step) and how often frames are drawn. */
const DEMOS = {
  '2d': {
    label: '2D patterns',
    script: 'demo_2d.py',
    drawInterval: 33,
    speeds: [12, 4, 1, 0],
    hidden: [4, 8, 16, 32],
    rates: [0.01, 0.03, 0.1],
    epochs: [100, 300, 1000],
    defaults: { hidden: 8, lr: 0.03, epochs: 300 },
    fixed: { batch: 32, noise: 0.1, seed: 0 },
  },
  mnist: {
    label: 'Handwritten digits',
    script: 'demo_mnist.py',
    drawInterval: 120,
    speeds: [40, 12, 3, 0],
    hidden: [16, 32, 64],
    rates: [0.001, 0.003, 0.01],
    epochs: [1, 3, 5],
    defaults: { hidden: 32, lr: 0.003, epochs: 3 },
    fixed: { batch: 64, seed: 0 },
  },
} as const

const SPEEDS = ['Slow', 'Normal', 'Fast', 'Max']

// Kept at module level so the network view's animation isn't restarted on every render.
const CLASS_NAMES = ['Class A', 'Class B']
const DIGIT_NAMES = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
const POINT_INPUTS = ['x', 'y']

type Visual = {
  points: Float32Array | null
  labels: Float32Array | null
  boundary: Float32Array | null
  images: Float32Array | null
  imageLabels: Float32Array | null
  weights: { data: Float32Array; shape: number[] } | null
  params: NetworkParams | null
  probabilities: Float32Array | null
  epoch: number
  step: number
  loss: number | null
  accuracy: number | null
  testAccuracy: number | null
}

const EMPTY: Visual = {
  points: null,
  labels: null,
  boundary: null,
  images: null,
  imageLabels: null,
  weights: null,
  params: null,
  probabilities: null,
  epoch: 0,
  step: 0,
  loss: null,
  accuracy: null,
  testAccuracy: null,
}

/** A phone held upright: the playground asks to be turned sideways. Matches Tailwind's max-sm:portrait. */
const UPRIGHT_PHONE = '(orientation: portrait) and (max-width: 639px)'

/**
 * Whether the playground has been on screen yet. Python (about 16 MB) only
 * loads from then on, so an upright phone that never turns doesn't download
 * it; turning back upright later keeps any training going.
 */
function useHasBeenShown() {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const query = window.matchMedia(UPRIGHT_PHONE)
    const update = () => {
      if (!query.matches) setShown(true)
    }
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return shown
}

export function NanoNetPlayground() {
  const shown = useHasBeenShown()
  const [demo, setDemo] = useState<Demo>('2d')
  const [dataset, setDataset] = useState('moons')
  const [settings, setSettings] = useState({
    '2d': { ...DEMOS['2d'].defaults },
    mnist: { ...DEMOS.mnist.defaults },
  })
  const [speed, setSpeed] = useState(1)
  const [visual, setVisual] = useState<Visual>(EMPTY)
  const [history, setHistory] = useState<HistoryPoint[]>([])

  const onFrame = useCallback((frame: Frame) => {
    const array = (name: string) => frame.arrays[name]?.data ?? null
    if (frame.kind === 'dataset') {
      setVisual((current) => ({ ...current, points: array('points'), labels: array('labels') }))
    } else if (frame.kind === 'samples') {
      setVisual((current) => ({ ...current, images: array('images'), imageLabels: array('labels') }))
    } else if (frame.kind === 'result') {
      setVisual((current) => ({ ...current, testAccuracy: frame.values.accuracy }))
    } else if (frame.kind === 'step') {
      const { epoch, step, loss, accuracy } = frame.values
      setVisual((current) => ({
        ...current,
        epoch,
        step,
        loss: loss ?? current.loss,
        accuracy,
        boundary: array('boundary') ?? current.boundary,
        weights: frame.arrays.W1 ?? current.weights,
        params: frame.arrays.W1
          ? { W1: frame.arrays.W1, b1: frame.arrays.b1, W2: frame.arrays.W2, b2: frame.arrays.b2 }
          : current.params,
        probabilities: array('probabilities') ?? current.probabilities,
      }))
      if (loss !== undefined) setHistory((current) => [...current, { step, loss }])
    }
  }, [])

  const worker = useNanoNetWorker(onFrame, shown)
  const busy = worker.status === 'running' || worker.status === 'paused'
  const spec = DEMOS[demo]
  const current = settings[demo]

  const train = () => {
    setVisual(EMPTY)
    setHistory([])
    const config = { ...spec.fixed, ...current, ...(demo === '2d' ? { dataset } : {}) }
    worker.run(demo, config, spec.drawInterval, spec.speeds[speed])
  }

  const changeSpeed = (index: number) => {
    setSpeed(index)
    worker.setDelay(spec.speeds[index])
  }

  const switchDemo = (next: Demo) => {
    if (next === demo) return
    if (busy) worker.stop()
    setDemo(next)
    setVisual(EMPTY)
    setHistory([])
  }

  const update = (key: 'hidden' | 'lr' | 'epochs', value: number) =>
    setSettings((all) => ({ ...all, [demo]: { ...all[demo], [key]: value } }))

  const codeFiles = useMemo(
    () => [
      { path: spec.script, label: spec.script },
      { path: 'nanonet/model.py', label: 'nanonet/model.py' },
      { path: 'nanonet/autograd.py', label: 'nanonet/autograd.py' },
      { path: 'nanonet/optim.py', label: 'nanonet/optim.py' },
      { path: 'playground.py', label: 'playground.py' },
    ],
    [spec.script]
  )

  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-24 sm:px-6 lg:px-12 lg:pt-32">
      <Link href="/projects/nanonet" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-accent">
        <ArrowLeft size={16} />
        NanoNet project
      </Link>
      <h1 className="mt-6 text-3xl font-bold leading-[1.05] tracking-[-0.02em] text-foreground sm:text-4xl lg:text-6xl">
        NanoNet <span className="text-accent">Playground</span>
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground lg:text-lg">
        Watch a neural network I built from scratch in NumPy learn, live. It runs entirely in your browser through
        Pyodide, with nothing sent to a server.
      </p>

      {/* Shown and hidden by CSS, so it is right from the first paint. */}
      <div className="mt-10 hidden flex-col items-center rounded-2xl border border-border bg-secondary/40 px-6 py-10 text-center max-sm:portrait:flex">
        <Smartphone size={36} className="rotate-90 text-accent" aria-hidden />
        <h2 className="mt-5 text-xl font-bold text-foreground">Turn your phone sideways</h2>
        <p className="mt-2 max-w-sm text-muted-foreground">
          The playground needs the width of landscape. Rotate your phone and it will appear here.
        </p>
        <p className="mt-4 text-xs text-muted-foreground">It downloads about 16 MB of Python the first time.</p>
      </div>

      <div className="max-sm:portrait:hidden">
          <div role="tablist" aria-label="Demos" className="mt-8 lg:mt-12 inline-flex gap-1 rounded-full border border-border p-1">
            {(Object.keys(DEMOS) as Demo[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={demo === key}
                onClick={() => switchDemo(key)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                  demo === key ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {DEMOS[key].label}
              </button>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_240px] lg:mt-8 lg:grid-cols-[1fr_320px] lg:gap-8">
            {/* Visualisation */}
            <div className="min-w-0 rounded-2xl border border-border p-4 lg:p-6">
              {demo === '2d' ? (
                <div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Each dot is a training point, coloured by its class. The background is what the network predicts at
                    every spot: the stronger the colour, the more certain it is. Press Train and watch the boundary bend
                    around the data. Spiral is the hard one.
                  </p>
                  <Legend items={[{ colour: 'bg-accent', label: 'Class A' }, { colour: 'bg-neutral-200', label: 'Class B' }]} />
                  <div className="mt-5">
                    <BoundaryPlot points={visual.points} labels={visual.labels} boundary={visual.boundary} />
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div>
                    <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">What each hidden neuron looks for</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      The weights from all 784 pixels into each neuron, as a 28×28 image. They start as noise and turn into stroke patterns.
                    </p>
                    <div className="mt-4 min-h-[120px]">
                      {visual.weights ? (
                        <NeuronGrid weights={visual.weights} tile={current.hidden > 32 ? 40 : 56} />
                      ) : (
                        <p className="text-sm text-muted-foreground">Press Train to start.</p>
                      )}
                    </div>
                    <Legend items={[{ colour: 'bg-accent', label: 'Excites the neuron' }, { colour: 'bg-neutral-200', label: 'Inhibits it' }]} />
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Its guesses on unseen digits</h2>
                    <div className="mt-4">
                      {visual.images ? (
                        <DigitPredictions images={visual.images} labels={visual.imageLabels} probabilities={visual.probabilities} />
                      ) : (
                        <p className="text-sm text-muted-foreground">Test digits appear here once training starts.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Controls */}
            <aside className="space-y-5 rounded-2xl border border-border p-4 lg:space-y-6 lg:p-6">
              {worker.status === 'loading' && (
                <p className="rounded-xl bg-secondary/60 p-3 text-sm text-muted-foreground" role="status">
                  {worker.statusText}… The first visit downloads about 16 MB of Python.
                </p>
              )}
              {worker.error && (
                <p className="rounded-xl bg-accent/10 p-3 text-sm text-accent" role="alert">
                  {worker.error}
                </p>
              )}

              {demo === '2d' && (
                <Choice label="Data" options={DATASETS} value={dataset} onChange={setDataset} disabled={busy} />
              )}
              <Choice
                label="Hidden neurons"
                options={spec.hidden.map((value) => ({ value, label: String(value) }))}
                value={current.hidden}
                onChange={(value) => update('hidden', value)}
                disabled={busy}
              />
              <Choice
                label="Learning rate"
                options={spec.rates.map((value) => ({ value, label: String(value) }))}
                value={current.lr}
                onChange={(value) => update('lr', value)}
                disabled={busy}
              />
              <Choice
                label="Epochs"
                options={spec.epochs.map((value) => ({ value, label: String(value) }))}
                value={current.epochs}
                onChange={(value) => update('epochs', value)}
                disabled={busy}
              />
              <Choice
                label="Speed"
                options={SPEEDS.map((label, value) => ({ value, label }))}
                value={speed}
                onChange={changeSpeed}
                disabled={!worker.canPause && busy}
              />

              <div className="flex flex-wrap gap-2">
                {!busy ? (
                  <button
                    type="button"
                    onClick={train}
                    disabled={worker.status !== 'ready'}
                    className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white transition-opacity disabled:opacity-40"
                  >
                    <Play size={16} />
                    Train
                  </button>
                ) : (
                  <>
                    {worker.canPause && (
                      <button
                        type="button"
                        onClick={worker.status === 'paused' ? worker.resume : worker.pause}
                        className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background"
                      >
                        {worker.status === 'paused' ? <Play size={16} /> : <Pause size={16} />}
                        {worker.status === 'paused' ? 'Resume' : 'Pause'}
                      </button>
                    )}
                    {worker.status === 'paused' && (
                      <button
                        type="button"
                        onClick={worker.step}
                        className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-3 text-sm font-semibold text-foreground"
                      >
                        <SkipForward size={16} />
                        Step
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={worker.stop}
                      className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-3 text-sm font-semibold text-foreground"
                    >
                      <Square size={14} />
                      Stop
                    </button>
                  </>
                )}
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-5 text-sm">
                <Stat label="Epoch" value={visual.step ? `${visual.epoch} / ${current.epochs}` : '–'} />
                <Stat label="Step" value={visual.step ? String(visual.step) : '–'} />
                <Stat label="Loss" value={visual.loss !== null ? visual.loss.toFixed(3) : '–'} />
                <Stat
                  label={demo === '2d' ? 'Accuracy' : 'Test accuracy'}
                  value={visual.accuracy !== null ? `${(visual.accuracy * 100).toFixed(1)}%` : '–'}
                />
                {visual.testAccuracy !== null && (
                  <Stat label="Final, 1,000 test digits" value={`${(visual.testAccuracy * 100).toFixed(1)}%`} wide />
                )}
              </dl>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Loss</p>
                <LossChart history={history} />
              </div>
            </aside>
          </div>

          <div className="mt-4 rounded-2xl border border-border p-4 lg:mt-8 lg:p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">Inside the network</h2>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              {demo === '2d'
                ? 'One training point at a time flows left to right. Lines light up by how much signal they carry (red adds, grey subtracts), and hidden neurons glow by how strongly they fire.'
                : 'One test digit at a time flows left to right. The 784 pixels are grouped into 49 blocks so the lines stay readable; lines light up by how much signal they carry (red adds, grey subtracts).'}
            </p>
            <div className="mt-5">
              {demo === '2d' ? (
                <NetworkView
                  params={visual.params}
                  examples={visual.points}
                  labels={visual.labels}
                  inputSize={2}
                  inputNames={POINT_INPUTS}
                  outputNames={CLASS_NAMES}
                  pooled={false}
                />
              ) : (
                <NetworkView
                  params={visual.params}
                  examples={visual.images}
                  labels={visual.imageLabels}
                  inputSize={784}
                  outputNames={DIGIT_NAMES}
                  pooled
                />
              )}
            </div>
          </div>

          <div className="mt-12">
            <h2 className="text-2xl font-bold text-foreground">The code that's running</h2>
            <p className="mt-2 max-w-2xl text-muted-foreground">
              The demo script uses NanoNet&apos;s own <code className="font-mono text-sm">MLP.train</code>; its{' '}
              <code className="font-mono text-sm">on_step</code> callback is how the page sees each step.
            </p>
            <div className="mt-6">
              <CodePanel files={codeFiles} />
            </div>
          </div>
      </div>
    </section>
  )
}

function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string
  options: Option<T>[]
  value: T
  onChange: (value: T) => void
  disabled?: boolean
}) {
  return (
    <fieldset disabled={disabled} className="disabled:opacity-50">
      <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={String(option.value)}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
              option.value === value ? 'border-foreground bg-foreground text-background' : 'border-border text-foreground hover:border-foreground/40'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function Stat({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? 'col-span-2' : undefined}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-semibold tabular-nums text-foreground">{value}</dd>
    </div>
  )
}

function Legend({ items }: { items: { colour: string; label: string }[] }) {
  return (
    <div className="mt-3 flex gap-5 text-xs text-muted-foreground">
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${item.colour}`} />
          {item.label}
        </span>
      ))}
    </div>
  )
}
