import type { GameState } from '../engine/types'
import { currentState } from '../engine/game'
import { P } from '../engine/params'
import { Overlay } from './MeetingModal'

// ECONOMIC DEBUG (prompt §35): the TRUE latent state the player normally
// cannot see, plus the decomposition of core inflation into its sources.
export default function DebugPanel({ game, onClose }: { game: GameState; onClose: () => void }) {
  const s = currentState(game)
  const contrib = [
    { k: 'Services ex shelter', v: P.pce_w_svc * s.svcInflation, raw: s.svcInflation },
    { k: 'Shelter', v: P.pce_w_shelter * s.shelterInflation, raw: s.shelterInflation },
    { k: 'Core goods', v: P.pce_w_goods * s.goodsInflation, raw: s.goodsInflation },
  ]

  return (
    <Overlay>
      <div className="panel modal-in max-h-[85vh] w-[680px] overflow-y-auto p-5">
        <div className="mb-1 text-[10px] tracking-[0.25em] text-term-red">ECONOMIC DEBUG — TRUE MODEL STATE (cheating!)</div>
        <p className="mb-4 text-[9px] text-term-dim">This is the latent state a real chairman never observes. Use it to understand the model, not to play.</p>

        <div className="grid grid-cols-3 gap-2">
          <D label="TRUE r* (real)" v={s.rStar} unit="%" />
          <D label="Staff r* estimate" v={s.rStarEstimate} unit="%" note={`error ${(s.rStarEstimate - s.rStar).toFixed(2)}pp`} />
          <D label="True output gap" v={s.outputGap} unit="%" note={`staff est. ${s.outputGapEstimate.toFixed(1)}%`} />
          <D label="Natural unemployment u*" v={s.uStar} unit="%" />
          <D label="Potential growth" v={s.potentialGrowth} unit="%" />
          <D label="Productivity trend" v={s.productivityTrend} unit="%" />
          <D label="Policy stance (blended)" v={s.stance} unit="" note={s.stance > 0.3 ? 'restrictive' : s.stance < -0.3 ? 'accommodative' : 'near neutral'} />
          <D label="FCI (+ = tight)" v={s.fci} unit="" />
          <D label="Credibility" v={s.credibility * 100} unit="" />
        </div>

        <div className="stat-label mb-2 mt-4 tracking-[0.25em]">CORE PCE DECOMPOSITION (monthly annualized = {s.corePCE.toFixed(2)}%)</div>
        {contrib.map((c) => (
          <div key={c.k} className="mb-1 flex items-center gap-2">
            <span className="w-40 text-[10px] text-term-dim">{c.k}</span>
            <div className="h-2.5 flex-1 rounded bg-term-border">
              <div
                className={`h-2.5 rounded ${c.v >= 0 ? 'bg-term-amber' : 'bg-term-blue'}`}
                style={{ width: `${Math.min(100, Math.abs(c.v) * 22)}%` }}
              />
            </div>
            <span className="w-24 text-right text-[10px] text-term-text">
              {c.v >= 0 ? '+' : ''}
              {c.v.toFixed(2)}pp <span className="text-term-dim">({c.raw.toFixed(1)}%)</span>
            </span>
          </div>
        ))}

        <div className="stat-label mb-2 mt-4 tracking-[0.25em]">ACTIVE SHOCKS (AR-decaying)</div>
        <div className="grid grid-cols-3 gap-2">
          <D label="Supply shock" v={s.shocks.supply} unit="" />
          <D label="Demand shock" v={s.shocks.demand} unit="" />
          <D label="Financial shock" v={s.shocks.financial} unit="" />
          <D label="Global shock" v={s.shocks.global} unit="" />
          <D label="Productivity shock" v={s.shocks.productivity} unit="" />
          <D label="Fiscal impulse" v={s.shocks.fiscal} unit="" />
        </div>

        <div className="stat-label mb-2 mt-4 tracking-[0.25em]">TRANSMISSION PIPELINE</div>
        <p className="mb-1 text-[10px] leading-5 text-term-dim">
          Your policy stance enters demand through a 24-month lag kernel peaking at ~10 months. The stance the economy is
          feeling TODAY is a weighted average of your last two years of policy — not this month's rate.
        </p>
        <div className="text-[10px] text-term-cyan">
          Lagged stance hitting demand now:{' '}
          {(() => {
            let lag = 0
            const H = game.history
            for (let k = 0; k < P.policyLagKernel.length; k++) {
              const idx = H.length - 1 - k
              lag += P.policyLagKernel[k] * (idx >= 0 ? H[idx].stance : H[0].stance)
            }
            return `${lag.toFixed(2)} (current-month stance: ${s.stance.toFixed(2)})`
          })()}
        </div>

        <button className="btn active mt-4 w-full py-2 font-bold tracking-widest" onClick={onClose}>
          CLOSE
        </button>
      </div>
    </Overlay>
  )
}

function D({ label, v, unit, note }: { label: string; v: number; unit: string; note?: string }) {
  return (
    <div className="rounded border border-term-border bg-term-panel2 p-2">
      <div className="stat-label text-[8.5px]">{label}</div>
      <div className="text-sm font-bold text-term-text">
        {v.toFixed(2)}
        {unit}
      </div>
      {note && <div className="text-[8.5px] text-term-dim">{note}</div>}
    </div>
  )
}
