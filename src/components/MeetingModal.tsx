import type { GameState } from '../engine/types'
import type { MeetingOutcome } from '../engine/game'
import { currentState, monthLabel } from '../engine/game'
import { STATEMENTS } from '../engine/press'
import { bp, pct } from '../ui/fmt'

// Post-decision: the official statement + how markets actually reacted (and why)
export default function MeetingModal({ game, outcome, onClose }: { game: GameState; outcome: MeetingOutcome; onClose: () => void }) {
  const s = currentState(game)
  const meeting = game.meetings[game.meetings.length - 1]
  const stmt = STATEMENTS.find((x) => x.id === meeting.decision.statementId)
  const r = outcome.reaction
  const toneColor = r.tone === 'bullish' ? 'text-term-green' : r.tone === 'bearish' ? 'text-term-red' : 'text-term-amber'

  return (
    <Overlay>
      <div className="panel modal-in w-[620px] p-5">
        <div className="mb-1 text-[10px] tracking-[0.25em] text-term-dim">FOMC STATEMENT · {monthLabel(game, game.month - 1)}</div>
        <div className="mb-3 text-xl font-bold text-term-amber">
          {meeting.decision.rateChange === 0 ? 'RATES UNCHANGED' : meeting.decision.rateChange > 0 ? `RATE HIKE ${bp(meeting.decision.rateChange)}` : `RATE CUT ${bp(meeting.decision.rateChange)}`}
          <span className="ml-3 text-term-text">→ {pct(s.policyRate, 2)}</span>
        </div>
        <div className="mb-4 rounded border border-term-border bg-term-panel2 p-3 text-[11px] italic leading-5 text-term-text">
          “The Committee decided to {meeting.decision.rateChange === 0 ? 'maintain the target range for the federal funds rate' : `${meeting.decision.rateChange > 0 ? 'raise' : 'lower'} the target range for the federal funds rate by ${Math.abs(Math.round(meeting.decision.rateChange * 100))} basis points`}.
          {meeting.decision.qt === 'qt' ? ' Balance sheet runoff will continue.' : meeting.decision.qt === 'qe' ? ' The Committee will expand asset purchases to support market functioning.' : ''}”
          <br />
          {stmt?.text}
        </div>

        <div className="mb-1 flex items-center gap-2">
          <span className="text-[10px] tracking-[0.25em] text-term-dim">MARKET REACTION</span>
          <span className={`text-[11px] font-bold uppercase ${toneColor}`}>{r.tone}</span>
        </div>
        <div className="mb-3 grid grid-cols-4 gap-2 text-center">
          <Tick label="2Y YIELD" v={`${r.d2y >= 0 ? '+' : ''}${(r.d2y * 100).toFixed(0)}bp`} good={r.d2y <= 0} />
          <Tick label="10Y YIELD" v={`${r.d10y >= 0 ? '+' : ''}${(r.d10y * 100).toFixed(0)}bp`} good={r.d10y <= 0} />
          <Tick label="S&P 500" v={`${r.dspx >= 0 ? '+' : ''}${r.dspx.toFixed(1)}%`} good={r.dspx >= 0} />
          <Tick label="DOLLAR" v={`${r.ddxy >= 0 ? '+' : ''}${r.ddxy.toFixed(1)}%`} good={Math.abs(r.ddxy) < 1} />
        </div>
        <div className="mb-4 rounded border-l-2 border-term-cyan bg-term-panel2 p-3 text-[11px] leading-5 text-term-text">
          <span className="mr-1 font-bold text-term-cyan">WHY:</span>
          {r.why}
        </div>

        <button className="btn active w-full py-2.5 font-bold tracking-[0.2em]" onClick={onClose}>
          PROCEED TO PRESS CONFERENCE →
        </button>
      </div>
    </Overlay>
  )
}

export function Overlay({ children }: { children: React.ReactNode }) {
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">{children}</div>
}

function Tick({ label, v, good }: { label: string; v: string; good: boolean }) {
  return (
    <div className="rounded border border-term-border bg-term-panel2 p-2">
      <div className="stat-label">{label}</div>
      <div className={`text-sm font-bold ${good ? 'text-term-green' : 'text-term-red'}`}>{v}</div>
    </div>
  )
}
