'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type Demo = '2d' | 'mnist'

export type Frame = {
  kind: string
  values: Record<string, number>
  arrays: Record<string, { data: Float32Array; shape: number[] }>
}

export type WorkerStatus = 'loading' | 'ready' | 'running' | 'paused' | 'error'

// Shared control slots, mirrored in public/playground/nanonet/worker.mjs.
const RUN = 0
const PAUSE = 1
const STOP = 2
const STEP = 3

/**
 * Owns the Pyodide worker that trains NanoNet. Pause and single-step need a
 * SharedArrayBuffer (the /playground pages are cross-origin isolated for it);
 * without one, training can still be stopped by restarting the worker.
 */
export function useNanoNetWorker(onFrame: (frame: Frame) => void, enabled: boolean) {
  const workerRef = useRef<Worker | null>(null)
  const controlRef = useRef<Int32Array | null>(null)
  const onFrameRef = useRef(onFrame)
  onFrameRef.current = onFrame

  const [status, setStatus] = useState<WorkerStatus>('loading')
  const [statusText, setStatusText] = useState('Starting')
  const [error, setError] = useState<string | null>(null)
  const [canPause, setCanPause] = useState(false)
  const [generation, setGeneration] = useState(0)

  useEffect(() => {
    if (!enabled) return
    const isolated = typeof SharedArrayBuffer !== 'undefined' && self.crossOriginIsolated
    controlRef.current = isolated ? new Int32Array(new SharedArrayBuffer(16)) : null
    setCanPause(isolated)
    setStatus('loading')
    setStatusText('Starting')

    let worker: Worker | null = null
    let blobUrl: string | null = null
    let cancelled = false
    const fail = (message: string) => {
      setError(message)
      setStatus('error')
    }

    // Started from a blob: URL rather than the file's own URL. A worker on a
    // cross-origin isolated page must itself be served with COEP headers, and
    // hosts don't always add them to static files (Netlify's CDN doesn't
    // apply next.config headers there). A blob worker inherits the page's.
    fetch('/playground/nanonet/worker.mjs')
      .then((response) => {
        if (!response.ok) throw new Error(`The playground's worker failed to load (${response.status}).`)
        return response.text()
      })
      .then((code) => {
        if (cancelled) return
        blobUrl = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }))
        worker = new Worker(blobUrl, { type: 'module' })
        workerRef.current = worker
        attach(worker)
      })
      .catch((reason) => !cancelled && fail(String(reason?.message ?? reason)))

    const attach = (worker: Worker) => {
      worker.onmessage = ({ data }) => {
        switch (data.type) {
          case 'status':
            setStatusText(data.text)
            break
          case 'ready':
            setStatus('ready')
            break
          case 'frame':
            onFrameRef.current({ kind: data.kind, values: data.values, arrays: data.arrays })
            break
          case 'done':
            setStatus('ready')
            break
          case 'error':
            setError(data.message)
            setStatus('error')
            break
        }
      }
      worker.onerror = (event) => fail(event.message || 'The playground could not start. Try reloading the page.')
    }

    return () => {
      cancelled = true
      worker?.terminate()
      if (blobUrl) URL.revokeObjectURL(blobUrl)
      workerRef.current = null
    }
  }, [enabled, generation])

  const setState = (value: number) => {
    const control = controlRef.current
    if (!control) return
    Atomics.store(control, 0, value)
    Atomics.notify(control, 0)
  }

  const run = useCallback((demo: Demo, config: Record<string, unknown>, drawInterval: number, delay: number) => {
    const control = controlRef.current
    if (control) {
      Atomics.store(control, 0, RUN)
      Atomics.store(control, 1, delay)
    }
    setError(null)
    setStatus('running')
    workerRef.current?.postMessage({ type: 'run', demo, config, drawInterval, control: control?.buffer })
  }, [])

  const pause = useCallback(() => {
    setState(PAUSE)
    setStatus('paused')
  }, [])

  const resume = useCallback(() => {
    setState(RUN)
    setStatus('running')
  }, [])

  const step = useCallback(() => setState(STEP), [])

  const stop = useCallback(() => {
    if (controlRef.current) {
      setState(STOP)
    } else {
      // No shared memory: the only way to interrupt Python is a fresh worker.
      setGeneration((value) => value + 1)
    }
  }, [])

  const setDelay = useCallback((delay: number) => {
    if (controlRef.current) Atomics.store(controlRef.current, 1, delay)
  }, [])

  return { status, statusText, error, canPause, run, pause, resume, step, stop, setDelay }
}
