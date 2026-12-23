Python packages for the NanoNet playground, taken from the Pyodide 314.0.8
release (https://github.com/pyodide/pyodide/releases/tag/314.0.8), the same
version as the `pyodide` npm package. `scripts/copy-pyodide.mjs` copies them
into `public/playground/pyodide/` at build time.

- numpy-2.4.6 (BSD-3-Clause). Its hash must match the `numpy` entry in
  `node_modules/pyodide/pyodide-lock.json`.

Pyodide itself is MPL-2.0.
