import type { GameState } from '../engine/types'
import { currentState, monthLabel } from '../engine/game'
import { signed } from '../ui/fmt'

// Left rail: the macro data actually on the chairman's desk (published, lagged)
export default function EconPanel({ game }: { game: GameState }) {
  const pub = game.published
  const s = currentState(game)
  const latestPayroll = pub.payrollsInitial[pub.payrollsInitial.length - 1]
  const prevPayrolls = pub.payrollsInitial.slice(-4, -1)

  return (
    <div className="flex flex-col gap-1.5">
      <div className="panel">
        <div className="panel-title">ECONOMY — LATEST DATA</div>
        <div className="p-2">
          <div className="mb-1 text-[9px] text-term-dim">data through {monthLabel(game, game.month - 1)} · subject to revision</div>
          <Row label="Core PCE (YoY)" value={pub.corePceYoY} target={2} fmt="pct2" hot={0.5} />
          <Row label="Core PCE (3M ann.)" value={pub.corePce3m} target={2} fmt="pct2" hot={0.5} />
          <Row label="Core PCE (6M ann.)" value={pub.corePce6m} target={2} fmt="pct2" hot={0.5} />
          <Row label="CPI (YoY)" value={pub.cpiYoY} target={2.4} fmt="pct2" hot={0.8} />
          <Row label="Core CPI (YoY)" value={pub.coreCpiYoY} target={2.4} fmt="pct2" hot={0.8} />
          <div className="my-1.5 border-t border-term-border" />
          <Row label="Unemployment" value={pub.unemployment} fmt="pct1" />
          <div className="flex items-baseline justify-between py-0.5">
            <span className="stat-label">Payrolls (initial)</span>
            <span className={`text-[12px] font-bold ${latestPayroll?.value >= 0 ? 'text-term-green' : 'text-term-red'}`}>
              {latestPayroll ? `${signed(latestPayroll.value, 0)}K` : '—'}
            </span>
          </div>
          {prevPayrolls.length > 0 && (
            <div className="pb-1 text-right text-[9px] text-term-dim">
              prior: {prevPayrolls.map((v) => `${signed(v.value, 0)}K${v.revision > 0 ? '*' : ''}`).join(' · ')}
              <div className="text-[8px]">* revised — first prints are unreliable</div>
            </div>
          )}
          <Row label="Wage Growth" value={pub.wageGrowth} fmt="pct1" />
          <Row label="Job Openings ratio" value={pub.jobOpenings} fmt="x2" />
          <div className="my-1.5 border-t border-term-border" />
          <Row label="GDP (Q, SAAR)" value={pub.gdpGrowth} fmt="pct1" signColor />
          <Row label="Retail Sales" value={pub.retailSalesGrowth} fmt="pct1" signColor />
          <Row label="ISM Manufacturing" value={pub.ism} fmt="n1" mid={50} />
          <Row label="Consumer Confidence" value={pub.confidence} fmt="n0" mid={100} />
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">EXPECTATIONS</div>
        <div className="p-2">
          <Row label="Inflation Exp. (1Y)" value={s.inflExpShort} target={2} fmt="pct1" hot={0.6} />
          <Row label="Inflation Exp. (5Y)" value={s.inflExpLong} target={2} fmt="pct1" hot={0.4} />
          {s.inflExpLong > 3 && (
            <div className="mt-1 rounded border border-term-red/50 bg-term-red/10 p-1.5 text-[9px] text-term-red">
              ⚠ Long-run expectations are de-anchoring
            </div>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">NEWSWIRE</div>
        <div className="max-h-52 overflow-y-auto p-2">
          {game.events.length === 0 && <div className="text-[10px] text-term-dim">No major developments.</div>}
          {game.events.slice(0, 10).map((e) => (
            <div key={e.id} className="mb-2 border-l-2 pl-2" style={{ borderColor: e.severity === 'crisis' ? '#ff5d5d' : e.severity === 'warning' ? '#ffb02e' : '#39d0d8' }}>
              <div className="text-[9px] text-term-dim">{monthLabel(game, e.month)}</div>
              <div className="text-[10px] font-bold text-term-text">{e.title}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Row({
  label,
  value,
  target,
  fmt,
  hot = 0,
  mid,
  signColor,
}: {
  label: string
  value: number
  target?: number
  fmt: 'pct2' | 'pct1' | 'n1' | 'n0' | 'x2'
  hot?: number
  mid?: number
  signColor?: boolean
}) {
  let color = 'text-term-text'
  if (target !== undefined && hot > 0) {
    color = value > target + hot ? 'text-term-red' : value < target - hot ? 'text-term-blue' : 'text-term-green'
  } else if (mid !== undefined) {
    color = value >= mid ? 'text-term-green' : 'text-term-red'
  } else if (signColor) {
    color = value >= 0 ? 'text-term-green' : 'text-term-red'
  }
  const text =
    fmt === 'pct2' ? `${value.toFixed(2)}%` : fmt === 'pct1' ? `${value.toFixed(1)}%` : fmt === 'n1' ? value.toFixed(1) : fmt === 'x2' ? value.toFixed(2) : value.toFixed(0)
  return (
    <div className="flex items-baseline justify-between py-0.5">
      <span className="stat-label">{label}</span>
      <span className={`text-[12px] font-bold ${color}`}>{text}</span>
    </div>
  )
}
