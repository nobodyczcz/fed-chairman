import { useState } from 'react'
import { Landmark, TrendingUp, Flame, Building2, TrendingDown, Anchor, Cpu } from 'lucide-react'
import { SCENARIOS } from '../engine/scenarios'

const ICONS: Record<string, React.ReactNode> = {
  'soft-landing': <TrendingUp size={20} />,
  stagflation: <Flame size={20} />,
  'banking-crisis': <Building2 size={20} />,
  recession: <TrendingDown size={20} />,
  unanchored: <Anchor size={20} />,
  'productivity-boom': <Cpu size={20} />,
}

export default function ScenarioSelect({ onStart, onResume }: { onStart: (id: string) => void; onResume?: () => void }) {
  const [sel, setSel] = useState<string | null>(null)
  const sc = SCENARIOS.find((s) => s.id === sel)

  return (
    <div className="flex h-full items-center justify-center overflow-y-auto p-6">
      <div className="w-full max-w-4xl">
        <div className="mb-8 text-center">
          <div className="mb-2 flex items-center justify-center gap-3 text-term-amber">
            <Landmark size={34} />
            <h1 className="text-4xl font-bold tracking-[0.25em]">FED CHAIRMAN</h1>
          </div>
          <p className="text-sm tracking-[0.35em] text-term-dim">MONETARY POLICY SIMULATOR · 美联储主席：宏观经济政策模拟器</p>
          <p className="mx-auto mt-4 max-w-2xl text-xs leading-5 text-term-dim">
            You control the Federal Funds Rate, the balance sheet, and — above all — expectations. The data you see is
            late, noisy and revised. Your policy acts with lags of 6–24 months. The market trades your future, not your
            present. Price stability. Maximum employment. Choose what to sacrifice.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              onClick={() => setSel(s.id)}
              className={`panel cursor-pointer p-4 text-left transition-all hover:border-term-amber ${sel === s.id ? 'border-term-amber ring-1 ring-term-amber' : ''}`}
            >
              <div className="mb-2 flex items-center gap-2 text-term-amber">
                {ICONS[s.id]}
                <span className="text-sm font-bold tracking-wider">{s.name}</span>
              </div>
              <div className="mb-2 text-[11px] text-term-cyan">{s.tagline}</div>
              <div className="text-[10px] text-term-dim">
                {'★'.repeat(s.difficulty)}
                {'☆'.repeat(3 - s.difficulty)} · {s.termMonths} months
              </div>
            </button>
          ))}
        </div>

        {sc && (
          <div className="panel modal-in mt-4 p-5">
            <div className="mb-1 text-xs tracking-[0.2em] text-term-amber">CHAIRMAN'S BRIEFING — {sc.name}</div>
            <p className="mb-3 text-xs leading-5 text-term-text">{sc.briefing}</p>
            <p className="mb-4 text-xs text-term-cyan">
              <span className="text-term-dim">OBJECTIVE: </span>
              {sc.objective}
            </p>
            <button
              onClick={() => onStart(sc.id)}
              className="btn active w-full py-3 text-sm font-bold tracking-[0.3em]"
            >
              TAKE OFFICE — {sc.startYear}
            </button>
          </div>
        )}

        {onResume && !sc && (
          <div className="mt-4 text-center">
            <button onClick={onResume} className="btn px-8 py-2 tracking-widest">
              RESUME SAVED TERM
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
