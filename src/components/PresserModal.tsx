import { Mic } from 'lucide-react'
import type { GameState, PresserAnswer } from '../engine/types'
import type { PresserQuestion } from '../engine/press'
import { Overlay } from './MeetingModal'

export default function PresserModal({
  game,
  presser,
  onAnswer,
}: {
  game: GameState
  presser: PresserQuestion
  onAnswer: (question: string, a: PresserAnswer) => void
}) {
  return (
    <Overlay>
      <div className="panel modal-in w-[640px] p-5">
        <div className="mb-2 flex items-center gap-2 text-term-amber">
          <Mic size={16} />
          <span className="text-[10px] tracking-[0.25em]">PRESS CONFERENCE</span>
        </div>
        <div className="mb-4 rounded border border-term-border bg-term-panel2 p-3 text-[12px] italic leading-5 text-term-text">
          {presser.question}
        </div>
        <div className="mb-1 text-[10px] text-term-dim">Your answer will move market expectations, inflation psychology, and Washington:</div>
        <div className="flex flex-col gap-2">
          {presser.answers.map((a) => (
            <button
              key={a.id}
              className="btn p-3 text-left text-[11px] leading-4 hover:bg-term-panel"
              onClick={() => onAnswer(presser.question, a)}
            >
              {a.text}
              <span className="mt-1 block text-[9px] text-term-dim">
                {a.expectedPathShift > 0.05 ? 'hawkish signal · ' : a.expectedPathShift < -0.05 ? 'dovish signal · ' : ''}
                {a.politicalShift < -3 ? 'eases political pressure' : a.politicalShift > 3 ? 'raises political pressure' : ''}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Overlay>
  )
}
