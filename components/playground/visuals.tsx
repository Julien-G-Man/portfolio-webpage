'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Drawn for the playground's dark panels: red for class 0 (a lighter shade of
 * the site's red, to read on black), light grey for class 1.
 */
const CLASS_0 = [229, 57, 53] as const
const CLASS_1 = [229, 229, 229] as const
/** The panel background, #141414. */
const BASE = [20, 20, 20] as const

const mix = (a: readonly number[], b: readonly number[], t: number) => a.map((value, i) => value + (b[i] - value) * t)

/** Must match GRID and EXTENT in public/playground/nanonet/python/demo_2d.py. */
const GRID = 64
const EXTENT = 1.25

/** Width of an element, kept up to date as it resizes. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

/**
 * The 2D demo: the background is the model's probability of class 1 at every
 * point of a GRID x GRID mesh, the dots are the training data. Fills the width
 * of its container as a square.
 */
export function BoundaryPlot({
  points,
  labels,
  boundary,
}: {
  points: Float32Array | null
  labels: Float32Array | null
  boundary: Float32Array | null
}) {
  const [wrapperRef, size] = useWidth<HTMLDivElement>()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const meshRef = useRef<HTMLCanvasElement | null>(null)
  const dot = Math.max(4, size / 110)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !size) return
    const scale = window.devicePixelRatio || 1
    canvas.width = size * scale
    canvas.height = size * scale
    const context = canvas.getContext('2d')
    if (!context) return
    context.setTransform(scale, 0, 0, scale, 0, 0)
    context.fillStyle = `rgb(${BASE.join(',')})`
    context.fillRect(0, 0, size, size)

    if (boundary) {
      meshRef.current ??= document.createElement('canvas')
      const mesh = meshRef.current
      mesh.width = GRID
      mesh.height = GRID
      const meshContext = mesh.getContext('2d')!
      const image = meshContext.createImageData(GRID, GRID)
      for (let row = 0; row < GRID; row++) {
        // Canvas rows run top to bottom; mesh rows run from -EXTENT upwards.
        const meshRow = GRID - 1 - row
        for (let col = 0; col < GRID; col++) {
          const p = boundary[meshRow * GRID + col]
          const strength = Math.min(1, Math.abs(p - 0.5) * 2) * (p > 0.5 ? 0.22 : 0.35)
          const colour = mix(BASE, mix(CLASS_0, CLASS_1, p), strength)
          const offset = (row * GRID + col) * 4
          image.data[offset] = colour[0]
          image.data[offset + 1] = colour[1]
          image.data[offset + 2] = colour[2]
          image.data[offset + 3] = 255
        }
      }
      meshContext.putImageData(image, 0, 0)
      context.imageSmoothingEnabled = true
      context.drawImage(mesh, 0, 0, size, size)
    }

    if (points && labels) {
      for (let i = 0; i < labels.length; i++) {
        const x = ((points[i * 2] + EXTENT) / (2 * EXTENT)) * size
        const y = ((EXTENT - points[i * 2 + 1]) / (2 * EXTENT)) * size
        context.beginPath()
        context.arc(x, y, dot, 0, Math.PI * 2)
        context.fillStyle = `rgb(${(labels[i] > 0.5 ? CLASS_1 : CLASS_0).join(',')})`
        context.fill()
        context.lineWidth = 1.5
        context.strokeStyle = `rgb(${BASE.join(',')})`
        context.stroke()
      }
    }
  }, [points, labels, boundary, size, dot])

  return (
    <div ref={wrapperRef} className="aspect-square w-full">
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size }}
        className="rounded-2xl border border-border"
        aria-label="Training data and the model's current decision boundary"
        role="img"
      />
    </div>
  )
}

/**
 * One 28x28 tile per hidden neuron, showing the weights from every input
 * pixel: red where ink excites the neuron, grey where it inhibits.
 * Each tile is scaled to its own largest weight.
 */
export function NeuronGrid({ weights, columns = 8, tile = 56 }: { weights: { data: Float32Array; shape: number[] } | null; columns?: number; tile?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hidden = weights?.shape[1] ?? 0
  const rows = Math.ceil(hidden / columns)
  // Tiles are 28px with a 2px gap on the canvas, scaled up for display.
  const width = columns * 30 - 2
  const height = rows * 30 - 2

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !weights) return
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')!
    context.clearRect(0, 0, width, height)
    const image = context.createImageData(width, height)
    for (let neuron = 0; neuron < hidden; neuron++) {
      let largest = 1e-9
      for (let pixel = 0; pixel < 784; pixel++) largest = Math.max(largest, Math.abs(weights.data[pixel * hidden + neuron]))
      const left = (neuron % columns) * 30
      const top = Math.floor(neuron / columns) * 30
      for (let pixel = 0; pixel < 784; pixel++) {
        const value = weights.data[pixel * hidden + neuron] / largest
        const colour = mix(BASE, value >= 0 ? CLASS_0 : CLASS_1, Math.min(1, Math.abs(value)))
        const offset = ((top + Math.floor(pixel / 28)) * width + left + (pixel % 28)) * 4
        image.data[offset] = colour[0]
        image.data[offset + 1] = colour[1]
        image.data[offset + 2] = colour[2]
        image.data[offset + 3] = 255
      }
    }
    context.putImageData(image, 0, 0)
  }, [weights, hidden, columns, width, height])

  if (!weights) return null
  return (
    <canvas
      ref={canvasRef}
      style={{ width: (width * tile) / 28, maxWidth: '100%', height: 'auto', imageRendering: 'pixelated' }}
      aria-label={`Incoming weights of the ${hidden} hidden neurons`}
      role="img"
    />
  )
}

/** A test digit, the model's current guess for it, and its confidence. */
export function DigitPredictions({
  images,
  labels,
  probabilities,
}: {
  images: Float32Array | null
  labels: Float32Array | null
  probabilities: Float32Array | null
}) {
  if (!images || !labels) return null
  return (
    <div className="grid grid-cols-8 gap-1.5 sm:gap-3">
      {Array.from(labels).map((label, i) => {
        const probs = probabilities?.subarray(i * 10, i * 10 + 10)
        let guess = -1
        let confidence = 0
        probs?.forEach((p, digit) => {
          if (p > confidence) {
            confidence = p
            guess = digit
          }
        })
        const correct = guess === label
        return (
          <figure key={i} className="flex min-w-0 flex-col items-center gap-1.5">
            <Digit pixels={images.subarray(i * 784, i * 784 + 784)} />
            <figcaption className="flex w-full flex-col items-center gap-1">
              <span className={`text-sm font-bold tabular-nums ${guess < 0 ? 'text-muted-foreground' : correct ? 'text-emerald-400' : 'text-accent'}`}>
                {guess < 0 ? '–' : guess}
              </span>
              <span className="h-1 w-full overflow-hidden rounded-full bg-border">
                <span
                  className={`block h-full rounded-full transition-[width] duration-150 ${correct ? 'bg-emerald-400' : 'bg-accent'}`}
                  style={{ width: `${Math.round(confidence * 100)}%` }}
                />
              </span>
            </figcaption>
          </figure>
        )
      })}
    </div>
  )
}

function Digit({ pixels }: { pixels: Float32Array }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext('2d')!
    const image = context.createImageData(28, 28)
    for (let i = 0; i < 784; i++) {
      const ink = Math.round(pixels[i] * 255)
      image.data[i * 4] = ink
      image.data[i * 4 + 1] = ink
      image.data[i * 4 + 2] = ink
      image.data[i * 4 + 3] = 255
    }
    context.putImageData(image, 0, 0)
  }, [pixels])
  return <canvas ref={canvasRef} width={28} height={28} className="aspect-square w-full max-w-12 rounded-md border border-border" style={{ imageRendering: 'pixelated' }} />
}
