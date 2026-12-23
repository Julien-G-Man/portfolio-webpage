'use client'

import { useEffect, useRef, useState } from 'react'

type Matrix = { data: Float32Array; shape: number[] }
export type NetworkParams = { W1: Matrix; b1: Matrix; W2: Matrix; b2: Matrix }

/** How long one example takes to pass through the network, in ms. */
const CYCLE = 1400
/** Faint weight lines drawn between pulses, as a fraction of full strength. */
const RESTING = 0.12

const RED = [229, 57, 53] as const
const LIGHT = [229, 229, 229] as const
const BASE = [20, 20, 20] as const

const rgba = (colour: readonly number[], alpha: number) => `rgba(${colour[0]},${colour[1]},${colour[2]},${alpha})`
const mix = (a: readonly number[], b: readonly number[], t: number) => a.map((value, i) => Math.round(value + (b[i] - value) * t))
/** 0 before `from`, 1 after `to`, smooth in between. */
const ramp = (t: number, from: number, to: number) => {
  const x = Math.min(1, Math.max(0, (t - from) / (to - from)))
  return x * x * (3 - 2 * x)
}

/**
 * One example's pass through NanoNet's MLP, the same maths as MLP.forward:
 * sigmoid hidden layer, softmax output. `inputs` are what the input nodes
 * show and `inputEdges[i][j]` the signal from input node i to hidden j; for
 * MNIST the 784 pixels are pooled into 7x7 blocks of 4x4 pixels.
 */
function forward(params: NetworkParams, x: Float32Array, pooled: boolean) {
  const [nIn, nHidden] = params.W1.shape
  const nOut = params.W2.shape[1]
  const W1 = params.W1.data
  const W2 = params.W2.data

  const hidden = new Float32Array(nHidden)
  for (let j = 0; j < nHidden; j++) {
    let z = params.b1.data[j]
    for (let i = 0; i < nIn; i++) z += x[i] * W1[i * nHidden + j]
    hidden[j] = 1 / (1 + Math.exp(-z))
  }

  const logits = new Float32Array(nOut)
  for (let o = 0; o < nOut; o++) {
    let z = params.b2.data[o]
    for (let j = 0; j < nHidden; j++) z += hidden[j] * W2[j * nOut + o]
    logits[o] = z
  }
  const top = Math.max(...logits)
  const exps = logits.map((z) => Math.exp(z - top))
  const total = exps.reduce((sum, value) => sum + value, 0)
  const output = exps.map((value) => value / total)

  let inputs: Float32Array
  let inputEdges: Float32Array // nInputNodes x nHidden
  if (pooled) {
    inputs = new Float32Array(49)
    inputEdges = new Float32Array(49 * nHidden)
    for (let pixel = 0; pixel < 784; pixel++) {
      const block = Math.floor(Math.floor(pixel / 28) / 4) * 7 + Math.floor((pixel % 28) / 4)
      inputs[block] += x[pixel] / 16
      if (x[pixel] === 0) continue
      for (let j = 0; j < nHidden; j++) inputEdges[block * nHidden + j] += x[pixel] * W1[pixel * nHidden + j]
    }
  } else {
    inputs = Float32Array.from(x, (value) => Math.min(1, Math.abs(value)))
    inputEdges = new Float32Array(nIn * nHidden)
    for (let i = 0; i < nIn; i++) for (let j = 0; j < nHidden; j++) inputEdges[i * nHidden + j] = x[i] * W1[i * nHidden + j]
  }

  const hiddenEdges = new Float32Array(nHidden * nOut)
  for (let j = 0; j < nHidden; j++) for (let o = 0; o < nOut; o++) hiddenEdges[j * nOut + o] = hidden[j] * W2[j * nOut + o]

  return { inputs, inputEdges, hidden, hiddenEdges, output }
}

/** Largest absolute value, at least a small floor so faint layers stay faint. */
const largest = (values: Float32Array, floor = 1e-6) => values.reduce((max, value) => Math.max(max, Math.abs(value)), floor)

/**
 * Draws lines from every node in `from` to every node in `to`, coloured by the
 * sign of each signal and as bright as its size. Lines are grouped into a few
 * brightness steps so the canvas draws a handful of paths, not thousands.
 */
function drawEdges(
  context: CanvasRenderingContext2D,
  from: { x: number; y: number }[],
  to: { x: number; y: number }[],
  signal: Float32Array,
  resting: Float32Array,
  pulse: number
) {
  const STEPS = 12
  const signalMax = largest(signal)
  const restingMax = largest(resting)
  const paths = Array.from({ length: STEPS * 2 }, () => new Path2D())
  const used = new Array(STEPS * 2).fill(false)
  for (let i = 0; i < from.length; i++) {
    for (let j = 0; j < to.length; j++) {
      const k = i * to.length + j
      const strength = RESTING * (Math.abs(resting[k]) / restingMax) + pulse * (Math.abs(signal[k]) / signalMax)
      const step = Math.min(STEPS - 1, Math.floor(strength * STEPS))
      if (step <= 0) continue
      const positive = (pulse > 0.05 ? signal[k] : resting[k]) >= 0
      const index = (positive ? 0 : STEPS) + step
      paths[index].moveTo(from[i].x, from[i].y)
      paths[index].lineTo(to[j].x, to[j].y)
      used[index] = true
    }
  }
  context.lineWidth = 1
  for (let index = 0; index < paths.length; index++) {
    if (!used[index]) continue
    const step = index % STEPS
    context.strokeStyle = rgba(index < STEPS ? RED : LIGHT, Math.min(0.9, (step / STEPS) * 0.9))
    context.stroke(paths[index])
  }
}

function column(count: number, x: number, top: number, bottom: number) {
  const gap = count > 1 ? (bottom - top) / (count - 1) : 0
  const start = count > 1 ? top : (top + bottom) / 2
  return Array.from({ length: count }, (_, i) => ({ x, y: start + i * gap }))
}

/**
 * The network as layers of nodes joined by their weights, with examples
 * passing through it one at a time. Reads the latest weights every frame, so
 * it changes as the model trains, and keeps running after training ends.
 */
export function NetworkView({
  params,
  examples,
  labels,
  inputSize,
  outputNames,
  inputNames,
  pooled,
}: {
  params: NetworkParams | null
  /** n x inputSize, row by row. */
  examples: Float32Array | null
  labels: Float32Array | null
  inputSize: number
  outputNames: string[]
  inputNames?: string[]
  pooled: boolean
}) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const latest = useRef({ params, examples, labels })
  latest.current = { params, examples, labels }
  const [caption, setCaption] = useState<{ truth: string; guess: string; confidence: number } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrapper = wrapperRef.current
    if (!canvas || !wrapper) return
    const context = canvas.getContext('2d')!
    let width = 0
    let height = 0
    let frame = 0
    let visible = true
    let exampleIndex = -1
    let captioned = -1
    let cycleStart = 0
    let order: number[] = []
    const digit = document.createElement('canvas')
    digit.width = 28
    digit.height = 28

    const resize = () => {
      width = wrapper.clientWidth
      // Shorter on narrow screens, so it fits a phone held sideways.
      const tallest = pooled ? 520 : 420
      height = Math.round(Math.min(tallest, window.innerHeight - 24, Math.max(260, width * (pooled ? 0.55 : 0.45))))
      const scale = window.devicePixelRatio || 1
      canvas.width = width * scale
      canvas.height = height * scale
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(scale, 0, 0, scale, 0, 0)
    }

    const nextExample = (count: number) => {
      if (order.length === 0) order = Array.from({ length: count }, (_, i) => i).sort(() => Math.random() - 0.5)
      exampleIndex = order.pop()!
    }

    const draw = (now: number) => {
      frame = 0
      const { params, examples, labels } = latest.current
      context.clearRect(0, 0, width, height)

      if (!params || !examples || !labels) {
        context.fillStyle = '#a3a3a3'
        context.font = '14px var(--font-sans, sans-serif)'
        context.textAlign = 'center'
        context.fillText('Press Train to see examples flow through the network.', width / 2, height / 2)
        return
      }

      const count = labels.length
      if (exampleIndex < 0 || exampleIndex >= count || now - cycleStart > CYCLE) {
        nextExample(count)
        cycleStart = now
      }
      const t = (now - cycleStart) / CYCLE
      const x = examples.subarray(exampleIndex * inputSize, (exampleIndex + 1) * inputSize)
      const pass = forward(params, x, pooled)
      const nHidden = params.W1.shape[1]

      // Pulse timing: input lines, hidden nodes, output lines, outputs, then fade.
      const fade = 1 - ramp(t, 0.82, 1)
      const inputPulse = ramp(t, 0, 0.25) * fade
      const hiddenPulse = ramp(t, 0.2, 0.4) * fade
      const outputPulse = ramp(t, 0.35, 0.6) * fade
      const resultPulse = ramp(t, 0.55, 0.7) * fade

      const top = 28
      const bottom = height - 28
      const left = pooled ? width * 0.2 : width * 0.16
      const inputNodes = column(pass.inputs.length, left, top, bottom)
      const hiddenNodes = column(nHidden, width * 0.52, top, bottom)
      const outputNodes = column(outputNames.length, Math.min(width * 0.84, width - 130), top + (bottom - top) * 0.12, bottom - (bottom - top) * 0.12)

      // Faint resting lines show the weights themselves (pooled for MNIST).
      const restingIn = pooled ? new Float32Array(49 * nHidden) : params.W1.data
      if (pooled) {
        for (let pixel = 0; pixel < 784; pixel++) {
          const block = Math.floor(Math.floor(pixel / 28) / 4) * 7 + Math.floor((pixel % 28) / 4)
          for (let j = 0; j < nHidden; j++) restingIn[block * nHidden + j] += params.W1.data[pixel * nHidden + j]
        }
      }

      context.globalCompositeOperation = 'lighter'
      drawEdges(context, inputNodes, hiddenNodes, pass.inputEdges, restingIn, inputPulse)
      drawEdges(context, hiddenNodes, outputNodes, pass.hiddenEdges, params.W2.data, outputPulse)
      context.globalCompositeOperation = 'source-over'

      const node = (point: { x: number; y: number }, radius: number, level: number, colour: readonly number[]) => {
        context.beginPath()
        context.arc(point.x, point.y, radius, 0, Math.PI * 2)
        context.fillStyle = `rgb(${mix(BASE, colour, 0.18 + 0.82 * level).join(',')})`
        context.fill()
        context.lineWidth = 1
        context.strokeStyle = rgba(LIGHT, 0.35)
        context.stroke()
      }
      const radius = (nodes: { y: number }[]) => Math.max(2.5, Math.min(7, nodes.length > 1 ? (nodes[1].y - nodes[0].y) * 0.32 : 7))

      inputNodes.forEach((point, i) => node(point, radius(inputNodes), pass.inputs[i] * inputPulse + 0.1, LIGHT))
      hiddenNodes.forEach((point, j) => node(point, radius(hiddenNodes), pass.hidden[j] * hiddenPulse, RED))

      let guess = 0
      pass.output.forEach((p, o) => {
        if (p > pass.output[guess]) guess = o
      })
      outputNodes.forEach((point, o) => {
        node(point, 9, pass.output[o] * resultPulse, o === guess ? RED : LIGHT)
        context.font = '600 13px var(--font-sans, sans-serif)'
        context.textAlign = 'left'
        context.textBaseline = 'middle'
        context.fillStyle = o === guess && resultPulse > 0.5 ? '#f5f5f5' : '#a3a3a3'
        context.fillText(outputNames[o], point.x + 18, point.y)
        context.font = '12px var(--font-sans, sans-serif)'
        context.fillStyle = rgba(LIGHT, 0.35 + 0.5 * resultPulse)
        context.fillText(`${Math.round(pass.output[o] * 100)}%`, point.x + 18 + context.measureText(outputNames[o]).width + 18, point.y)
      })

      // Layer names, and node names where there is room.
      context.font = '600 11px var(--font-sans, sans-serif)'
      context.fillStyle = '#737373'
      context.textAlign = 'center'
      context.textBaseline = 'alphabetic'
      context.fillText(pooled ? 'INPUT · 7×7 PIXEL BLOCKS' : 'INPUT', inputNodes[0].x, 14)
      context.fillText(`HIDDEN · ${nHidden} SIGMOID`, hiddenNodes[0].x, 14)
      context.fillText('OUTPUT · SOFTMAX', outputNodes[0].x + 24, 14)
      if (inputNames) {
        context.textAlign = 'right'
        context.textBaseline = 'middle'
        context.font = '12px var(--font-sans, sans-serif)'
        context.fillStyle = '#a3a3a3'
        inputNodes.forEach((point, i) => context.fillText(`${inputNames[i]} = ${x[i].toFixed(2)}`, point.x - 16, point.y))
      }

      // The example going through: the digit itself, or its class.
      if (pooled) {
        const image = digit.getContext('2d')!.createImageData(28, 28)
        for (let i = 0; i < 784; i++) {
          const ink = Math.round(x[i] * 255)
          image.data.set([ink, ink, ink, 255], i * 4)
        }
        digit.getContext('2d')!.putImageData(image, 0, 0)
        const size = Math.min(112, width * 0.1)
        context.imageSmoothingEnabled = false
        context.globalAlpha = 0.4 + 0.6 * fade
        context.drawImage(digit, width * 0.04, height / 2 - size / 2, size, size)
        context.globalAlpha = 1
        context.strokeStyle = rgba(LIGHT, 0.25)
        context.strokeRect(width * 0.04, height / 2 - size / 2, size, size)
      }

      if (captioned !== exampleIndex) {
        captioned = exampleIndex
        setCaption({ truth: outputNames[labels[exampleIndex]], guess: outputNames[guess], confidence: pass.output[guess] })
      }

      if (visible) frame = requestAnimationFrame(draw)
    }

    resize()
    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (!frame) frame = requestAnimationFrame(draw)
    })
    resizeObserver.observe(wrapper)
    // Turning a phone changes the screen's height without changing this panel's width.
    const onWindowResize = () => {
      resize()
      if (!frame) frame = requestAnimationFrame(draw)
    }
    window.addEventListener('resize', onWindowResize)
    // Only animate while the panel is on screen.
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !frame) frame = requestAnimationFrame(draw)
    })
    visibility.observe(wrapper)
    frame = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      window.removeEventListener('resize', onWindowResize)
      visibility.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputSize, pooled, outputNames, inputNames])

  return (
    <div>
      <div ref={wrapperRef} className="w-full">
        <canvas ref={canvasRef} role="img" aria-label="The network's layers, with examples passing through it" />
      </div>
      <p className="mt-3 h-5 text-sm text-muted-foreground" aria-live="off">
        {caption && params && (
          <>
            Example: <span className="font-semibold text-foreground">{caption.truth}</span>. The network says{' '}
            <span className={caption.guess === caption.truth ? 'font-semibold text-emerald-400' : 'font-semibold text-accent'}>
              {caption.guess}
            </span>{' '}
            ({Math.round(caption.confidence * 100)}% sure).
          </>
        )}
      </p>
    </div>
  )
}
