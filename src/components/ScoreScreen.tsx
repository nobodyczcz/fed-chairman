import { Landmark } from 'lucide-react'
import type { GameState } from '../engine/types'
import { computeScore, postMortem, taylorGapSummary } from '../engine/scoring'
import { yoyOf } from '../engine/engine'
import { monthLabel } from '../engine/game'

export default function ScoreScreen({ game, onRestart }: { game: GameState; onRestart: () => void }) {
  const score = computeScore(game)
  const pm = postMortem(game)
  const offset = game.history.findIndex((s) => s.month === 0)

  const forecastRows = game.forecasts
    .filter((f) => f.horizonMonth <= game.month)
    .map((f) => {
      const idx = offset + f.horizonMonth
      const s = game.history[idx]
      const actualInfl = yoyOf(game.history.slice(0, idx), (h) => h.corePCE, s.corePCE)
      return {
        when: monthLabel(game, f.horizonMonth),
        cells: [
          { label: 'Core PCE', fc: f.inflation, act: actualInfl },
          { label: 'Unemp.', fc: f.unemployment, act: s.unemployment },
          { label: 'GDP', fc: f.gdpGrowth, act: s.gdpGrowth },
          { label: 'Fed Funds', fc: f.fedFunds, act: s.policyRate },
        ],
      }
    })

  return (
    <div className="flex h-full items-start justify-center overflow-y-auto p-6">
      <div className="w-full max-w-3xl">
        <div className="mb-6 text-center">
          <div className="mb-1 flex items-center justify-center gap-2 text-term-amber">
            <Landmark size={26} />
            <span className="text-2xl font-bold tracking-[0.25em]">TERM COMPLETE</span>
          </div>
          <div className="text-[11px] text-term-dim">{monthLabel(game, 0)} — {monthLabel(game, game.month - 1)}</div>
        </div>

        <div className="panel mb-4 p-6 text-center">
          <div className="stat-label mb-2 tracking-[0.3em]">FED CHAIRMAN SCORE</div>
          <div className={`text-6xl font-bold ${score.overall >= 70 ? 'text-term-green' : score.overall >= 50 ? 'text-term-amber' : 'text-term-red'}`}>
            {score.overall}
            <span className="text-2xl text-term-dim"> / 100</span>
          </div>
          <p className="mx-auto mt-4 max-w-xl text-[12px] leading-5 text-term-text">{score.verdict}</p>
        </div>

        <div className="mb-4 grid grid-cols-4 gap-2">
          <Pillar label="PRICE STABILITY" v={score.priceStability} />
          <Pillar label="EMPLOYMENT" v={score.employment} />
          <Pillar label="GROWTH" v={score.growth} />
          <Pillar label="FINANCIAL STABILITY" v={score.financialStability} />
        </div>

        <div className="panel mb-4 p-4">
          <div className="stat-label mb-2 tracking-[0.25em]">THE RECORD</div>
          {score.details.map((d, i) => (
            <div key={i} className="mb-1 text-[11px] leading-5 text-term-text">· {d}</div>
          ))}
          <div className="mt-2 text-[11px] leading-5 text-term-cyan">{taylorGapSummary(game)}</div>
        </div>

        <div className="panel mb-4 p-4">
          <div className="stat-label mb-3 tracking-[0.25em]">POST-MORTEM — WHAT THE LAGS DID TO YOU</div>
          {pm.map((item) => (
            <div key={item.title} className="mb-3 border-l-2 border-term-amber pl-3">
              <div className="mb-1 text-[12px] font-bold text-term-amber">{item.title}</div>
              <p className="text-[11px] leading-5 text-term-dim">{item.body}</p>
            </div>
          ))}
        </div>

        {forecastRows.length > 0 && (
          <div className="panel mb-4 p-4">
            <div className="stat-label mb-3 tracking-[0.25em]">YOUR FORECASTS vs REALITY</div>
            {forecastRows.map((row) => (
              <div key={row.when} className="mb-2">
                <div className="mb-1 text-[10px] text-term-cyan">{row.when}</div>
                <div className="grid grid-cols-4 gap-2">
                  {row.cells.map((c) => {
                    const err = Math.abs(c.fc - c.act)
                    return (
                      <div key={c.label} className="rounded border border-term-border bg-term-panel2 p-2 text-center">
                        <div className="stat-label">{c.label}</div>
                        <div className="text-[11px]">
                          <span className="text-term-dim">you: {c.fc.toFixed(1)}</span>{' '}
                          <span className={err < 0.6 ? 'text-term-green' : err < 1.5 ? 'text-term-amber' : 'text-term-red'}>
                            actual: {c.act.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        <button className="btn active mb-8 w-full py-3 font-bold tracking-[0.3em]" onClick={onRestart}>
          NEW TERM
        </button>
      </div>
    </div>
  )
}

function Pillar({ label, v }: { label: string; v: number }) {
  const color = v >= 70 ? 'text-term-green' : v >= 50 ? 'text-term-amber' : 'text-term-red'
  return (
    <div className="panel p-3 text-center">
      <div className="stat-label mb-1 text-[8.5px]">{label}</div>
      <div className={`text-3xl font-bold ${color}`}>{v}</div>
    </div>
  )
}
