import { useCallback, useEffect, useMemo, useState } from 'react'
import type { GameState, PolicyDecision, PresserAnswer, EconEvent } from './engine/types'
import { newGame, holdMeeting, answerPresser, addForecast, forecastDue, monthLabel, type MeetingOutcome } from './engine/game'
import ScenarioSelect from './components/ScenarioSelect'
import TopBar from './components/TopBar'
import EconPanel from './components/EconPanel'
import Dashboard from './components/Dashboard'
import MarketPanel from './components/MarketPanel'
import DecisionPanel from './components/DecisionPanel'
import MeetingModal from './components/MeetingModal'
import PresserModal from './components/PresserModal'
import EventModal from './components/EventModal'
import ForecastModal from './components/ForecastModal'
import ScoreScreen from './components/ScoreScreen'
import DebugPanel from './components/DebugPanel'
import IntelPanel from './components/IntelPanel'
import HelpModal from './components/HelpModal'

type Modal =
  | { type: 'meeting'; outcome: MeetingOutcome }
  | { type: 'presser'; outcome: MeetingOutcome }
  | { type: 'events'; events: EconEvent[] }
  | { type: 'forecast' }
  | { type: 'intel' }
  | { type: 'debug' }
  | { type: 'help' }
  | null

const SAVE_KEY = 'fed-chairman-save-v1'

export default function App() {
  const [game, setGame] = useState<GameState | null>(null)
  const [modal, setModal] = useState<Modal>(null)
  const [showScore, setShowScore] = useState(false)
  const [hasSave, setHasSave] = useState(false)

  useEffect(() => {
    setHasSave(!!localStorage.getItem(SAVE_KEY))
  }, [])

  useEffect(() => {
    if (game && !game.gameOver) {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(game))
      } catch {
        /* storage full — ignore */
      }
    }
  }, [game])

  const start = useCallback((scenarioId: string) => {
    const g = newGame(scenarioId, (Math.random() * 2 ** 31) | 0)
    setGame(g)
    setShowScore(false)
    setModal(forecastDue(g) ? { type: 'forecast' } : null)
  }, [])

  const resume = useCallback(() => {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return
    try {
      const g = JSON.parse(raw) as GameState
      setGame(g)
      setShowScore(false)
      setModal(forecastDue(g) ? { type: 'forecast' } : null)
    } catch {
      localStorage.removeItem(SAVE_KEY)
    }
  }, [])

  const onMeeting = useCallback(
    (decision: PolicyDecision) => {
      if (!game) return
      const { game: g2, outcome } = holdMeeting(game, decision)
      setGame(g2)
      setModal({ type: 'meeting', outcome })
    },
    [game],
  )

  const afterMeeting = useCallback((outcome: MeetingOutcome) => {
    setModal({ type: 'presser', outcome })
  }, [])

  const onPresserAnswer = useCallback(
    (question: string, ans: PresserAnswer, outcome: MeetingOutcome) => {
      if (!game) return
      const g2 = answerPresser(game, question, ans)
      setGame(g2)
      if (outcome.events.length > 0) setModal({ type: 'events', events: outcome.events })
      else finishTurn(g2)
    },
    [game],
  )

  const finishTurn = useCallback((g: GameState) => {
    if (g.gameOver) {
      localStorage.removeItem(SAVE_KEY)
      setShowScore(true)
      setModal(null)
    } else if (forecastDue(g)) {
      setModal({ type: 'forecast' })
    } else {
      setModal(null)
    }
  }, [])

  const onForecast = useCallback(
    (f: { inflation: number; unemployment: number; gdpGrowth: number; fedFunds: number }) => {
      if (!game) return
      setGame(addForecast(game, f))
      setModal(null)
    },
    [game],
  )

  const quit = useCallback(() => {
    setGame(null)
    setShowScore(false)
    setModal(null)
    setHasSave(!!localStorage.getItem(SAVE_KEY))
  }, [])

  const needForecast = useMemo(() => (game ? forecastDue(game) : false), [game])

  if (!game) return <ScenarioSelect onStart={start} onResume={hasSave ? resume : undefined} />
  if (showScore) return <ScoreScreen game={game} onRestart={quit} />

  return (
    <div className="flex h-full flex-col gap-1.5 p-1.5" style={{ minWidth: 1100 }}>
      <TopBar
        game={game}
        onIntel={() => setModal({ type: 'intel' })}
        onDebug={() => setModal({ type: 'debug' })}
        onHelp={() => setModal({ type: 'help' })}
        onQuit={quit}
      />
      <div className="flex min-h-0 flex-1 gap-1.5">
        <div className="w-[230px] shrink-0 overflow-y-auto">
          <EconPanel game={game} />
        </div>
        <div className="min-w-0 flex-1 overflow-y-auto">
          <Dashboard game={game} />
        </div>
        <div className="w-[240px] shrink-0 overflow-y-auto">
          <MarketPanel game={game} />
        </div>
      </div>
      <DecisionPanel game={game} disabled={modal !== null || needForecast} onHoldMeeting={onMeeting} />

      {modal?.type === 'meeting' && (
        <MeetingModal game={game} outcome={modal.outcome} onClose={() => afterMeeting(modal.outcome)} />
      )}
      {modal?.type === 'presser' && (
        <PresserModal
          game={game}
          presser={modal.outcome.presser}
          onAnswer={(q, a) => onPresserAnswer(q, a, modal.outcome)}
        />
      )}
      {modal?.type === 'events' && (
        <EventModal events={modal.events} monthLabel={monthLabel(game, game.month - 1)} onClose={() => finishTurn(game)} />
      )}
      {modal?.type === 'forecast' && <ForecastModal game={game} onSubmit={onForecast} />}
      {modal?.type === 'intel' && <IntelPanel game={game} onClose={() => setModal(null)} />}
      {modal?.type === 'debug' && <DebugPanel game={game} onClose={() => setModal(null)} />}
      {modal?.type === 'help' && <HelpModal onClose={() => setModal(null)} />}
    </div>
  )
}
