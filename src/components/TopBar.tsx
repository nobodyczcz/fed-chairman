import { Landmark, BookOpenText, Bug, HelpCircle, LogOut, Gauge } from 'lucide-react'
import type { GameState } from '../engine/types'
import { monthLabel, scenarioOf, currentState } from '../engine/game'
import { taylorRate } from '../engine/engine'
import { pct } from '../ui/fmt'

export default function TopBar({
  game,
  onIntel,
  onDebug,
  onHelp,
  onQuit,
}: {
  game: GameState
  onIntel: () => void
  onDebug: () => void
  onHelp: () => void
  onQuit: () => void
}) {
  const s = currentState(game)
  const taylor = taylorRate(s, game.published.corePceYoY)
  const sc = scenarioOf(game)
  const progress = Math.min(100, (game.month / game.termMonths) * 100)

  return (
    <div className="panel flex items-center gap-5 px-4 py-2">
      <div className="flex items-center gap-2 text-term-amber">
        <Landmark size={22} />
        <div>
          <div className="text-[13px] font-bold leading-4 tracking-[0.18em]">FED CHAIRMAN</div>
          <div className="text-[9px] tracking-[0.14em] text-term-dim">{sc.name}</div>
        </div>
      </div>

      <div className="border-l border-term-border pl-5">
        <div className="stat-label">FED FUNDS RATE</div>
        <div className="text-3xl font-bold leading-8 text-term-amber">{pct(s.policyRate, 2)}</div>
      </div>

      <div className="border-l border-term-border pl-5">
        <div className="stat-label">MKT EXPECTED (12M)</div>
        <div className={`text-lg font-bold ${s.mktExpectedRate12m < s.policyRate - 0.2 ? 'text-term-green' : s.mktExpectedRate12m > s.policyRate + 0.2 ? 'text-term-red' : 'text-term-text'}`}>
          {pct(s.mktExpectedRate12m, 2)}
        </div>
        <div className="text-[9px] text-term-dim">{s.mktExpectedRate12m < s.policyRate - 0.2 ? 'market prices cuts' : s.mktExpectedRate12m > s.policyRate + 0.2 ? 'market prices hikes' : 'on hold'}</div>
      </div>

      <div className="border-l border-term-border pl-5">
        <div className="stat-label">TAYLOR RULE GUIDANCE</div>
        <div className="text-lg font-bold text-term-cyan">{pct(taylor, 2)}</div>
        <div className="text-[9px] text-term-dim">staff estimate — not binding</div>
      </div>

      <div className="border-l border-term-border pl-5">
        <div className="stat-label">POLITICAL PRESSURE</div>
        <Meter value={s.politicalPressure} danger={70} />
      </div>

      <div className="border-l border-term-border pl-5">
        <div className="stat-label">CREDIBILITY</div>
        <Meter value={s.credibility * 100} danger={101} good />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <div className="text-right">
          <div className="text-base font-bold text-term-text">{monthLabel(game)}</div>
          <div className="mt-1 h-1 w-32 rounded bg-term-border">
            <div className="h-1 rounded bg-term-amber" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-0.5 text-[9px] text-term-dim">
            month {game.month + 1} / {game.termMonths}
          </div>
        </div>
        <div className="flex gap-1.5">
          <button className="btn flex items-center gap-1" onClick={onIntel} title="Economic Intelligence">
            <BookOpenText size={13} /> INTEL
          </button>
          <button className="btn flex items-center gap-1" onClick={onDebug} title="Economic Debug (true state)">
            <Bug size={13} /> DEBUG
          </button>
          <button className="btn" onClick={onHelp} title="How to play">
            <HelpCircle size={13} />
          </button>
          <button className="btn" onClick={onQuit} title="Quit to menu">
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}

function Meter({ value, danger, good }: { value: number; danger: number; good?: boolean }) {
  const color = good
    ? value > 65
      ? 'bg-term-green'
      : value > 35
        ? 'bg-term-amber'
        : 'bg-term-red'
    : value >= danger
      ? 'bg-term-red'
      : value > danger * 0.6
        ? 'bg-term-amber'
        : 'bg-term-green'
  return (
    <div className="mt-1 flex items-center gap-2">
      <div className="h-2 w-20 rounded bg-term-border">
        <div className={`h-2 rounded ${color}`} style={{ width: `${Math.min(100, value)}%` }} />
      </div>
      <span className="text-[10px] text-term-dim">{Math.round(value)}</span>
    </div>
  )
}
