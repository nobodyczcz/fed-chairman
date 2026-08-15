import { AlertTriangle, Newspaper } from 'lucide-react'
import type { EconEvent } from '../engine/types'
import { Overlay } from './MeetingModal'

export default function EventModal({ events, monthLabel, onClose }: { events: EconEvent[]; monthLabel: string; onClose: () => void }) {
  const crisis = events.some((e) => e.severity === 'crisis')
  return (
    <Overlay>
      <div className={`panel modal-in w-[560px] p-5 ${crisis ? 'border-term-red' : ''}`}>
        <div className={`mb-3 flex items-center gap-2 ${crisis ? 'text-term-red' : 'text-term-amber'}`}>
          {crisis ? <AlertTriangle size={18} /> : <Newspaper size={18} />}
          <span className="text-[10px] tracking-[0.25em]">{crisis ? 'BREAKING — CRISIS' : 'ECONOMIC INTELLIGENCE BULLETIN'} · {monthLabel}</span>
        </div>
        {events.map((e) => (
          <div key={e.id} className="mb-3">
            <div className={`mb-1 text-base font-bold ${e.severity === 'crisis' ? 'text-term-red' : 'text-term-text'}`}>{e.title}</div>
            <p className="text-[11px] leading-5 text-term-dim">{e.body}</p>
          </div>
        ))}
        <p className="mb-3 text-[9px] text-term-dim">
          Shocks propagate through the economy over months — you will see the effects in the data with a lag, not as an instant number change.
        </p>
        <button className="btn active w-full py-2 font-bold tracking-widest" onClick={onClose}>
          ACKNOWLEDGE
        </button>
      </div>
    </Overlay>
  )
}
