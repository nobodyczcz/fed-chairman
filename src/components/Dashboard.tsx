import { useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ReferenceDot,
  Legend,
} from 'recharts'
import type { GameState } from '../engine/types'
import { buildSeries, type ChartRow } from '../ui/fmt'

// Center: the macro dashboard. Time-series with FOMC decision overlays.
export default function Dashboard({ game }: { game: GameState }) {
  const [win, setWin] = useState(36)
  const data = useMemo(() => buildSeries(game, win), [game, win])

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between px-1">
        <span className="text-[10px] tracking-[0.2em] text-term-dim">MACRO DASHBOARD · ▲/▼ markers = your rate decisions</span>
        <div className="flex gap-1">
          {[12, 36, 60, 120].map((w) => (
            <button key={w} className={`btn px-2 py-0.5 text-[10px] ${win === w ? 'active' : ''}`} onClick={() => setWin(w)}>
              {w / 12}Y
            </button>
          ))}
        </div>
      </div>

      <Chart title="INFLATION (YoY)" data={data} refY={2} refLabel="2% target" series={[
        { key: 'corePceYoY', name: 'Core PCE', color: '#ffb02e', width: 2 },
        { key: 'cpiYoY', name: 'CPI', color: '#ff5d5d', width: 1 },
        { key: 'core3m', name: 'Core 3M ann.', color: '#39d0d8', width: 1, dash: '4 3' },
        { key: 'expShort', name: '1Y Infl. Exp.', color: '#8b98ab', width: 1, dash: '2 3' },
      ]} withDecisions />

      <div className="grid grid-cols-2 gap-1.5">
        <Chart title="LABOR MARKET" data={data} h={150} series={[
          { key: 'unemployment', name: 'Unemployment', color: '#58a6ff', width: 2 },
          { key: 'uStar', name: 'u* (natural, est.)', color: '#8b98ab', width: 1, dash: '3 3' },
          { key: 'wage', name: 'Wage Growth', color: '#2ee59d', width: 1 },
        ]} withDecisions />
        <Chart title="GDP GROWTH (ann.)" data={data} h={150} refY={0} series={[
          { key: 'gdp', name: 'GDP', color: '#2ee59d', width: 2 },
        ]} withDecisions />
      </div>

      <div className="grid grid-cols-2 gap-1.5">
        <Chart title="POLICY RATE & MARKET PATH" data={data} h={150} series={[
          { key: 'ffr', name: 'Fed Funds', color: '#ffb02e', width: 2, step: true },
          { key: 'mktExp', name: 'Mkt expected (12m)', color: '#39d0d8', width: 1, dash: '4 3' },
          { key: 'y2', name: '2Y', color: '#58a6ff', width: 1 },
          { key: 'y10', name: '10Y', color: '#c792ea', width: 1 },
        ]} />
        <Chart title="S&P 500" data={data} h={150} series={[
          { key: 'spx', name: 'S&P 500', color: '#2ee59d', width: 2 },
        ]} domain={['auto', 'auto']} withDecisions />
      </div>
    </div>
  )
}

interface SeriesDef {
  key: keyof ChartRow
  name: string
  color: string
  width: number
  dash?: string
  step?: boolean
}

function Chart({
  title,
  data,
  series,
  refY,
  refLabel,
  h = 190,
  domain,
  withDecisions,
}: {
  title: string
  data: ChartRow[]
  series: SeriesDef[]
  refY?: number
  refLabel?: string
  h?: number
  domain?: [unknown, unknown]
  withDecisions?: boolean
}) {
  const decisionDots = withDecisions
    ? data.filter((d) => d.decision !== undefined).map((d) => ({ ...d, up: (d.decision ?? 0) > 0 }))
    : []
  const anchorKey = series[0].key

  return (
    <div className="panel">
      <div className="panel-title">{title}</div>
      <div style={{ height: h }} className="p-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 10, bottom: 0, left: -18 }}>
            <XAxis dataKey="label" tick={{ fontSize: 8.5, fill: '#8b98ab' }} stroke="#1d2635" interval="preserveStartEnd" minTickGap={28} />
            <YAxis tick={{ fontSize: 9, fill: '#8b98ab' }} stroke="#1d2635" domain={(domain as [number, number]) ?? ['auto', 'auto']} />
            <Tooltip
              contentStyle={{ background: '#0d1119', border: '1px solid #1d2635', fontSize: 10, fontFamily: 'inherit' }}
              labelStyle={{ color: '#ffb02e' }}
            />
            <Legend wrapperStyle={{ fontSize: 9 }} iconSize={8} />
            {refY !== undefined && (
              <ReferenceLine y={refY} stroke="#8b98ab" strokeDasharray="3 3" label={refLabel ? { value: refLabel, fontSize: 8, fill: '#8b98ab', position: 'insideTopRight' } : undefined} />
            )}
            {series.map((s) => (
              <Line
                key={s.key as string}
                type={s.step ? 'stepAfter' : 'monotone'}
                dataKey={s.key as string}
                name={s.name}
                stroke={s.color}
                strokeWidth={s.width}
                strokeDasharray={s.dash}
                dot={false}
                isAnimationActive={false}
                connectNulls
              />
            ))}
            {decisionDots.map((d) => {
              const y = d[anchorKey]
              if (typeof y !== 'number') return null
              return (
                <ReferenceDot
                  key={`dec-${d.m}`}
                  x={d.label}
                  y={y}
                  r={3.5}
                  fill={d.up ? '#ff5d5d' : '#2ee59d'}
                  stroke="#07090f"
                  shape={(props: { cx?: number; cy?: number }) => {
                    const { cx = 0, cy = 0 } = props
                    return d.up ? (
                      <polygon points={`${cx},${cy - 5} ${cx - 4},${cy + 3} ${cx + 4},${cy + 3}`} fill="#ff5d5d" />
                    ) : (
                      <polygon points={`${cx},${cy + 5} ${cx - 4},${cy - 3} ${cx + 4},${cy - 3}`} fill="#2ee59d" />
                    )
                  }}
                />
              )
            })}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
