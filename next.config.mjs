import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants.js'

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // The playground pauses training from the page while Python is busy in a
  // worker, which needs SharedArrayBuffer, which browsers only allow on
  // cross-origin isolated pages. Scoped to /playground so the rest of the site
  // is unaffected.
  async headers() {
    return [
      {
        source: '/playground/:path*',
        headers: [
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
          { key: 'Cross-Origin-Embedder-Policy', value: 'require-corp' },
        ],
      },
    ]
  },
}

export default async function config(phase) {
  // Put Pyodide into public/ for the playground (see scripts/copy-pyodide.mjs).
  if (phase === PHASE_PRODUCTION_BUILD || phase === PHASE_DEVELOPMENT_SERVER) {
    await import('./scripts/copy-pyodide.mjs')
  }
  return nextConfig
}
