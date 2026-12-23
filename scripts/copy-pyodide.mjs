// Runs from next.config.mjs on every build and dev start, so it works whatever
// build command the host uses; `npm run copy-pyodide` runs it by hand.
//
// Copies the Pyodide runtime (from the pinned `pyodide` npm package) and the
// Python packages the NanoNet playground needs into public/, so the playground
// loads everything from this site rather than a third-party CDN.
//
// The npm package ships Pyodide's core but not its package wheels, so NumPy's
// wheel is committed under vendor/pyodide-packages. It comes from the same
// Pyodide release as the npm package; bump both together.
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pyodideDir = dirname(createRequire(import.meta.url).resolve('pyodide/package.json'))
const target = join(root, 'public', 'playground', 'pyodide')

const coreFiles = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']

// Next loads its config in several processes at once, so copy only what is
// missing or changed rather than clearing the folder first.
function copy(from, to) {
  if (existsSync(to) && statSync(to).size === statSync(from).size) return
  copyFileSync(from, to)
}

mkdirSync(target, { recursive: true })
for (const file of coreFiles) copy(join(pyodideDir, file), join(target, file))

const packagesDir = join(root, 'vendor', 'pyodide-packages')
const wheels = readdirSync(packagesDir).filter((file) => file.endsWith('.whl'))
for (const wheel of wheels) copy(join(packagesDir, wheel), join(target, wheel))
