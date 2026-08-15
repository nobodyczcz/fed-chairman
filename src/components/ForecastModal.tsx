import { useState } from 'react'
import { Crosshair } from 'lucide-react'
import type { GameState } from '../engine/types'
import { currentState, monthLabel } from '../engine/game'
import { Overlay } from './MeetingModal'

// Prompt §25: before setting policy, the chairman must write down a 12-month
// forecast. It is graded at the end of the term.
export default function ForecastModal({
  game,
  onSubmit,
}: {
  game: GameState
  onSubmit: (f: { inflation: number; unemployment: number; gdpGrowth: number; fedFunds: number }) => void
}) {
  const s = currentState(game)
  const [inflation, setInflation] = useState(game.published.corePceYoY.toFixed(1))
  const [unemployment, setUnemployment] = useState(game.published.unemployment.toFixed(1))
  const [gdp, setGdp] = useState(game.published.gdpGrowth.toFixed(1))
  const [ffr, setFfr] = useState(s.policyRate.toFixed(2))

  const submit = () => {
    onSubmit({
      inflation: parseFloat(inflation) || 0,
      unemployment: parseFloat(unemployment) || 0,
      gdpGrowth: parseFloat(gdp) || 0,
      fedFunds: parseFloat(ffr) || 0,
    })
  }

  return (
    <Overlay>
      <div className="panel modal-in w-[520px] p-5">
        <div className="mb-2 flex items-center gap-2 text-term-amber">
          <Crosshair size={16} />
          <span className="text-[10px] tracking-[0.25em]">MY FORECAST — 12 MONTHS AHEAD</span>
        </div>
        <p className="mb-4 text-[11px] leading-5 text-term-dim">
          Central banking is forecasting. Before you touch the rate, commit to where you think the economy will be in{' '}
          <span className="text-term-text">{monthLabel(game, game.month + 12)}</span>. Your forecasts are graded at the end
          of your term against what actually happened.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Core PCE Inflation (%)" value={inflation} set={setInflation} />
          <Field label="Unemployment (%)" value={unemployment} set={setUnemployment} />
          <Field label="GDP Growth (%)" value={gdp} set={setGdp} />
          <Field label="Fed Funds Rate (%)" value={ffr} set={setFfr} />
        </div>
        <button className="btn active mt-4 w-full py-2.5 font-bold tracking-[0.2em]" onClick={submit}>
          COMMIT FORECAST
        </button>
      </div>
    </Overlay>
  )
}

function Field({ label, value, set }: { label: string; value: string; set: (v: string) => void }) {
  return (
    <label className="block">
      <span className="stat-label">{label}</span>
      <input
        className="mt-1 w-full rounded border border-term-border bg-term-panel2 px-2 py-1.5 text-sm font-bold text-term-amber outline-none focus:border-term-amber"
        value={value}
        onChange={(e) => set(e.target.value)}
        inputMode="decimal"
      />
    </label>
  )
}
