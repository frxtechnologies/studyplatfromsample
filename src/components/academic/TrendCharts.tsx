/** Two single-series weekly charts. Each measure has its own axis and chart. */
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

export interface Week {
  start: string
  label: string
  hours: number
  questions: number
  accuracy: number | null
}

const axis = {
  tickLine: false,
  tick: { fill: 'var(--muted)', fontSize: 11 },
} as const

function Readout({ active, week, value }: { active?: boolean; week?: Week; value: (w: Week) => string }) {
  if (!active || !week) return null
  return (
    <div className="rounded-md border border-line bg-surface px-2.5 py-1.5 shadow-pop">
      <div className="font-semibold t-small num">{value(week)}</div>
      <div className="text-muted t-caption">Week of {week.label}</div>
    </div>
  )
}

const MARGIN = { top: 10, right: 10, bottom: 0, left: 0 }

export function AccuracyChart({ data }: { data: Week[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={MARGIN}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis {...axis} dataKey="label" axisLine={{ stroke: 'var(--line-2)' }} minTickGap={20} />
        <YAxis {...axis} axisLine={false} domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tickFormatter={(v) => `${v}%`} width={40} />
        <Tooltip
          cursor={{ stroke: 'var(--line-2)' }}
          isAnimationActive={false}
          content={({ active, payload }) => (
            <Readout active={active} week={payload?.[0]?.payload as Week | undefined} value={(w) => (w.accuracy === null ? 'No answers' : `${w.accuracy}% accuracy`)} />
          )}
        />
        <Line
          dataKey="accuracy"
          type="linear"
          connectNulls
          stroke="var(--chart)"
          strokeWidth={2}
          dot={{ r: 4, fill: 'var(--chart)', stroke: 'var(--surface)', strokeWidth: 2 }}
          activeDot={{ r: 5, fill: 'var(--chart)', stroke: 'var(--surface)', strokeWidth: 2 }}
          animationDuration={500}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function HoursChart({ data }: { data: Week[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={MARGIN} barCategoryGap={2}>
        <CartesianGrid vertical={false} stroke="var(--line)" />
        <XAxis {...axis} dataKey="label" axisLine={{ stroke: 'var(--line-2)' }} minTickGap={20} />
        <YAxis {...axis} axisLine={false} allowDecimals={false} tickFormatter={(v) => `${v} h`} width={40} />
        <Tooltip
          cursor={{ fill: 'var(--sunken)' }}
          isAnimationActive={false}
          content={({ active, payload }) => (
            <Readout active={active} week={payload?.[0]?.payload as Week | undefined} value={(w) => `${w.hours} hours · ${w.questions} questions`} />
          )}
        />
        <Bar dataKey="hours" fill="var(--chart)" maxBarSize={22} radius={[4, 4, 0, 0]} animationDuration={500} />
      </BarChart>
    </ResponsiveContainer>
  )
}
