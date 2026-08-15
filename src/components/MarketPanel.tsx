import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, ReferenceLine } from 'recharts'
import type { GameState } from '../engine/types'
import { currentState } from '../engine/game'

// Right rail: live market prices + the Treasury yield curve
export default function MarketPanel({ game }: { game: GameState }) {
  const s = currentState(game)
  const prev = game.history[game.history.length - 2] ?? s
  const curve = [
    { t: '3M', y: +s.y3m.toFixed(2), py: +prev.y3m.toFixed(2) },
    { t: '2Y', y: +s.y2.toFixed(2), py: +prev.y2.toFixed(2) },
    { t: '5Y', y: +s.y5.toFixed(2), py: +prev.y5.toFixed(2) },
    { t: '10Y', y: +s.y10.toFixed(2), py: +prev.y10.toFixed(2) },
    { t: '30Y', y: +s.y30.toFixed(2), py: +prev.y30.toFixed(2) },
  ]
  const inverted = s.y2 > s.y10 + 0.05

  return (
    <div className="flex flex-col gap-1.5">
      <div className="panel">
        <div className="panel-title">MARKETS — LIVE</div>
        <div className="p-2">
          <Quote label="S&P 500" value={s.spx.toFixed(0)} chg={((s.spx / prev.spx - 1) * 100)} suffix="%" />
          <Quote label="10Y Treasury" value={`${s.y10.toFixed(2)}%`} chg={(s.y10 - prev.y10) * 100} suffix="bp" invert />
          <Quote label="2Y Treasury" value={`${s.y2.toFixed(2)}%`} chg={(s.y2 - prev.y2) * 100} suffix="bp" invert />
          <Quote label="Mortgage 30Y" value={`${s.mortgageRate.toFixed(2)}%`} chg={(s.mortgageRate - prev.mortgageRate) * 100} suffix="bp" invert />
          <Quote label="Credit Spread" value={`${(s.creditSpread * 100).toFixed(0)}bp`} chg={(s.creditSpread - prev.creditSpread) * 100} suffix="bp" invert />
          <Quote label="DXY" value={s.dxy.toFixed(1)} chg={((s.dxy / prev.dxy - 1) * 100)} suffix="%" />
          <Quote label="Gold" value={s.gold.toFixed(0)} chg={((s.gold / prev.gold - 1) * 100)} suffix="%" />
          <Quote label="VIX" value={s.vix.toFixed(1)} chg={s.vix - prev.vix} suffix="" invert />
          {s.spxDrawdown < -10 && (
            <div className="mt-1 text-[9px] text-term-red">S&P drawdown from peak: {s.spxDrawdown.toFixed(0)}%</div>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">
          TREASURY YIELD CURVE {inverted && <span className="text-term-red"> · INVERTED</span>}
        </div>
        <div className="h-36 p-1">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={curve} margin={{ top: 8, right: 8, bottom: 0, left: -22 }}>
              <XAxis dataKey="t" tick={{ fontSize: 9, fill: '#8b98ab' }} stroke="#1d2635" />
              <YAxis tick={{ fontSize: 9, fill: '#8b98ab' }} stroke="#1d2635" domain={['auto', 'auto']} />
              <Tooltip contentStyle={tt} formatter={(v, n) => [`${v}%`, n === 'y' ? 'now' : 'last month']} />
              <Line dataKey="py" stroke="#3a4658" strokeDasharray="4 3" dot={false} strokeWidth={1.5} isAnimationActive={false} />
              <Line dataKey="y" stroke="#ffb02e" dot={{ r: 2.5, fill: '#ffb02e' }} strokeWidth={2} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="px-2 pb-2 text-[9px] text-term-dim">
          2s10s: <span className={inverted ? 'text-term-red' : 'text-term-green'}>{((s.y10 - s.y2) * 100).toFixed(0)}bp</span>
          {inverted && ' — the curve is pricing future cuts / recession risk'}
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">BANKING & CREDIT</div>
        <div className="p-2">
          <Bar label="Bank Stress" value={s.bankStress} max={100} danger={60} />
          <Bar label="Bank Capital" value={s.bankCapital} max={16} danger={-1} goodHigh />
          <div className="flex items-baseline justify-between py-0.5">
            <span className="stat-label">Credit Growth</span>
            <span className={`text-[12px] font-bold ${s.creditGrowth >= 0 ? 'text-term-green' : 'text-term-red'}`}>
              {s.creditGrowth >= 0 ? '+' : ''}
              {s.creditGrowth.toFixed(1)}%
            </span>
          </div>
          <div className="flex items-baseline justify-between py-0.5">
            <span className="stat-label">Default Rate</span>
            <span className={`text-[12px] font-bold ${s.defaults > 2.5 ? 'text-term-red' : 'text-term-text'}`}>{s.defaults.toFixed(1)}%</span>
          </div>
          {s.inBankingCrisis && (
            <div className="mt-1 animate-pulse rounded border border-term-red bg-term-red/15 p-1.5 text-center text-[10px] font-bold text-term-red">
              ⚠ BANKING CRISIS IN PROGRESS
            </div>
          )}
          {!s.inBankingCrisis && s.inCreditCrunch && (
            <div className="mt-1 rounded border border-term-amber bg-term-amber/10 p-1.5 text-center text-[10px] font-bold text-term-amber">
              CREDIT CRUNCH — lending standards tight
            </div>
          )}
        </div>
      </div>

      <div className="panel">
        <div className="panel-title">HOUSING</div>
        <div className="p-2">
          <div className="flex items-baseline justify-between py-0.5">
            <span className="stat-label">Home Prices (ann.)</span>
            <span className={`text-[12px] font-bold ${s.homePriceGrowth >= 0 ? 'text-term-green' : 'text-term-red'}`}>
              {s.homePriceGrowth >= 0 ? '+' : ''}
              {s.homePriceGrowth.toFixed(1)}%
            </span>
          </div>
          <div className="flex items-baseline justify-between py-0.5">
            <span className="stat-label">Housing Starts</span>
            <span className="text-[12px] font-bold text-term-text">{s.housingStarts.toFixed(2)}M</span>
          </div>
          <div className="flex items-baseline justify-between py-0.5">
            <span className="stat-label">Avg locked mortgage</span>
            <span className="text-[12px] font-bold text-term-dim">{s.avgLockedMortgage.toFixed(1)}%</span>
          </div>
          {s.mortgageRate - s.avgLockedMortgage > 1.5 && (
            <div className="mt-1 text-[9px] text-term-dim">Lock-in effect: owners won't sell — supply frozen, prices supported</div>
          )}
        </div>
      </div>
    </div>
  )
}

const tt = { background: '#0d1119', border: '1px solid #1d2635', fontSize: 10, fontFamily: 'inherit' }

function Quote({ label, value, chg, suffix, invert }: { label: string; value: string; chg: number; suffix: string; invert?: boolean }) {
  const good = invert ? chg <= 0 : chg >= 0
  return (
    <div className="flex items-baseline justify-between py-[3px]">
      <span className="stat-label">{label}</span>
      <span className="flex items-baseline gap-2">
        <span className="text-[12px] font-bold text-term-text">{value}</span>
        <span className={`w-14 text-right text-[10px] ${good ? 'text-term-green' : 'text-term-red'}`}>
          {chg >= 0 ? '+' : ''}
          {suffix === 'bp' ? chg.toFixed(0) : chg.toFixed(1)}
          {suffix}
        </span>
      </span>
    </div>
  )
}

function Bar({ label, value, max, danger, goodHigh }: { label: string; value: number; max: number; danger: number; goodHigh?: boolean }) {
  const p = Math.min(100, (value / max) * 100)
  const color = goodHigh
    ? value > max * 0.65
      ? 'bg-term-green'
      : value > max * 0.5
        ? 'bg-term-amber'
        : 'bg-term-red'
    : value >= danger
      ? 'bg-term-red'
      : value > danger * 0.6
        ? 'bg-term-amber'
        : 'bg-term-green'
  return (
    <div className="py-0.5">
      <div className="flex justify-between">
        <span className="stat-label">{label}</span>
        <span className="text-[10px] text-term-dim">{value.toFixed(0)}</span>
      </div>
      <div className="mt-0.5 h-1.5 rounded bg-term-border">
        <div className={`h-1.5 rounded ${color}`} style={{ width: `${p}%` }} />
      </div>
    </div>
  )
}
