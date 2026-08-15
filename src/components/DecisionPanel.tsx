import { useMemo, useState } from 'react'
import { Gavel, Users } from 'lucide-react'
import type { GameState, PolicyDecision, QTStance } from '../engine/types'
import { currentState } from '../engine/game'
import { committeeRecommendations } from '../engine/committee'
import { STATEMENTS } from '../engine/press'
import { expectedMove } from '../engine/market'
import { bp } from '../ui/fmt'

// Bottom: the FOMC decision console — rate, balance sheet, statement language.
export default function DecisionPanel({
  game,
  disabled,
  onHoldMeeting,
}: {
  game: GameState
  disabled: boolean
  onHoldMeeting: (d: PolicyDecision) => void
}) {
  const s = currentState(game)
  const [rate, setRate] = useState(0)
  const [qt, setQt] = useState<QTStance>(s.qt)
  const [stmt, setStmt] = useState('assess')
  const [showCommittee, setShowCommittee] = useState(false)

  const recs = useMemo(() => committeeRecommendations(s, game.published), [s, game.published])
  const mktExp = useMemo(() => expectedMove(s, game.history), [s, game.history])
  const chosen = STATEMENTS.find((x) => x.id === stmt)!
  const crisisMode = s.inBankingCrisis

  const submit = () => {
    onHoldMeeting({ rateChange: rate, qt, guidance: chosen.guidance, statementId: stmt })
    setRate(0)
  }

  const rateOpts = crisisMode ? [-1.0, -0.5, -0.25, 0, 0.25] : [-0.5, -0.25, 0, 0.25, 0.5]

  return (
    <div className={`panel px-3 py-2 ${disabled ? 'pointer-events-none opacity-60' : ''}`}>
      <div className="flex items-center gap-4">
        <div>
          <div className="stat-label mb-1">POLICY RATE {mktExp !== 0 && <span className="text-term-cyan">· mkt expects {bp(mktExp)}</span>}</div>
          <div className="flex gap-1">
            {rateOpts.map((r) => (
              <button
                key={r}
                className={`btn min-w-[52px] font-bold ${rate === r ? (r > 0 ? 'danger active' : r < 0 ? 'success active' : 'active') : ''}`}
                onClick={() => setRate(r)}
              >
                {r === 0 ? 'HOLD' : bp(r)}
              </button>
            ))}
          </div>
        </div>

        <div className="border-l border-term-border pl-4">
          <div className="stat-label mb-1">BALANCE SHEET</div>
          <div className="flex gap-1">
            {(['qe', 'maintain', 'qt'] as QTStance[]).map((q) => (
              <button key={q} className={`btn ${qt === q ? 'active' : ''}`} onClick={() => setQt(q)}>
                {q === 'qe' ? 'QE' : q === 'maintain' ? 'MAINTAIN' : 'QT'}
              </button>
            ))}
          </div>
        </div>

        <div className="min-w-0 flex-1 border-l border-term-border pl-4">
          <div className="stat-label mb-1">STATEMENT LANGUAGE (forward guidance — words move markets)</div>
          <div className="flex flex-wrap gap-1">
            {STATEMENTS.map((x) => (
              <button
                key={x.id}
                className={`btn max-w-[320px] truncate text-[10px] ${stmt === x.id ? 'active' : ''}`}
                title={x.text}
                onClick={() => setStmt(x.id)}
              >
                <span className={x.guidance === 'hawkish' ? 'font-bold' : ''}>
                  [{x.guidance === 'hawkish' ? 'HAWK' : x.guidance === 'dovish' ? 'DOVE' : 'NEUTRAL'}]
                </span>{' '}
                {x.text.slice(1, 44)}…
              </button>
            ))}
          </div>
        </div>

        <button className="btn flex items-center gap-1.5" onClick={() => setShowCommittee(!showCommittee)}>
          <Users size={13} /> COMMITTEE
        </button>

        <button
          className="btn active flex items-center gap-2 px-5 py-3 text-[13px] font-bold tracking-[0.15em]"
          onClick={submit}
        >
          <Gavel size={16} /> HOLD FOMC MEETING
        </button>
      </div>

      {showCommittee && (
        <div className="modal-in mt-2 grid grid-cols-4 gap-2 border-t border-term-border pt-2">
          {recs.map((r) => (
            <div key={r.member.name} className="rounded border border-term-border bg-term-panel2 p-2">
              <div className="flex justify-between text-[10px]">
                <span className="font-bold text-term-text">{r.member.name}</span>
                <span className={r.member.label === 'Hawk' ? 'text-term-red' : r.member.label === 'Dove' ? 'text-term-blue' : 'text-term-dim'}>
                  {r.member.label} · {r.move === 0 ? 'HOLD' : bp(r.move)}
                </span>
              </div>
              <div className="mt-1 text-[9px] leading-4 text-term-dim">{r.rationale}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
