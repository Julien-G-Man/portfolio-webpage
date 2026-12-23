'use client'

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'

export type HistoryPoint = { step: number; loss: number }

/** Keeps the chart light: at most this many points are drawn. */
const MAX_POINTS = 300

export function LossChart({ history }: { history: HistoryPoint[] }) {
  const every = Math.ceil(history.length / MAX_POINTS)
  const points = every > 1 ? history.filter((_, i) => i % every === 0 || i === history.length - 1) : history

  return (
    <div className="h-36" aria-label="Training loss over steps" role="img">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 4, right: 4, bottom: 0, left: -18 }}>
          <XAxis dataKey="step" type="number" domain={[0, 'dataMax']} tick={{ fontSize: 11, fill: '#a3a3a3' }} tickLine={false} axisLine={false} />
          <YAxis domain={[0, 'auto']} tick={{ fontSize: 11, fill: '#a3a3a3' }} tickLine={false} axisLine={false} width={44} tickFormatter={(value: number) => value.toFixed(1)} />
          <Line type="monotone" dataKey="loss" stroke="#E53935" strokeWidth={2} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
