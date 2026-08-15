// Game orchestration layer: wires scenarios, the monthly engine step, data
// publication, meetings, and the press conference into a turn loop.
// Still UI-free — the React layer only calls these functions.
import { RNG } from './rng'
import { stepMonth } from './engine'
import { publishData } from './data'
import { buildInitialHistory, SCENARIOS, type Scenario } from './scenarios'
import { generatePresser, type PresserQuestion } from './press'
import type { EconEvent, GameState, MarketReaction, PolicyDecision, PresserAnswer } from './types'

export interface MeetingOutcome {
  reaction: MarketReaction
  presser: PresserQuestion
  events: EconEvent[]
}

export function newGame(scenarioId: string, seed: number): GameState {
  const sc = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]
  const rng = new RNG(seed)
  const history = buildInitialHistory(sc, rng)
  const game: GameState = {
    seed,
    scenarioId: sc.id,
    month: 0,
    startYear: sc.startYear,
    startMonthOfYear: 0,
    history,
    published: publishData(history, rng, []),
    events: [],
    meetings: [],
    forecasts: [],
    presserLog: [],
    gameOver: false,
    gameOverReason: null,
    termMonths: sc.termMonths,
  }
  // burn the rng state deterministically per seed for the game phase
  ;(game as GameState & { _rngState?: number })._rngState = seed ^ 0x9e3779b9
  return game
}

// RNG is reconstructed from a stored counter so the game object stays
// serializable (allows save/load via localStorage).
function gameRng(game: GameState): RNG {
  return new RNG((game.seed ^ (game.month * 2654435761)) >>> 0)
}

export function scenarioOf(game: GameState): Scenario {
  return SCENARIOS.find((s) => s.id === game.scenarioId) ?? SCENARIOS[0]
}

// Player pressed HOLD FOMC MEETING. Advances the economy one month.
export function holdMeeting(game: GameState, decision: PolicyDecision): { game: GameState; outcome: MeetingOutcome } {
  const rng = gameRng(game)
  const { next, events, reaction } = stepMonth(game.history, decision, rng)
  const history = [...game.history, next]
  const published = publishData(history, rng, game.published.payrollsInitial)
  const presser = generatePresser(next, published, decision)

  const meetings = [
    ...game.meetings,
    {
      month: game.month,
      decision,
      rateAfter: next.policyRate,
      marketSurprise: reaction ? 0 : 0,
      reaction: reaction!,
    },
  ]
  const month = game.month + 1
  const gameOver = month >= game.termMonths
  const g2: GameState = {
    ...game,
    month,
    history,
    published,
    events: [...events, ...game.events].slice(0, 60),
    meetings,
    gameOver,
    gameOverReason: gameOver ? 'Your term as Chair has ended.' : null,
  }
  return { game: g2, outcome: { reaction: reaction!, presser, events } }
}

// Press-conference answer: words move expectations immediately.
export function answerPresser(game: GameState, question: string, ans: PresserAnswer): GameState {
  const H = [...game.history]
  const last = { ...H[H.length - 1] }
  last.mktExpectedRate12m = Math.max(0, last.mktExpectedRate12m + ans.expectedPathShift)
  last.inflExpShort = Math.max(0.5, last.inflExpShort + ans.inflExpShift)
  last.politicalPressure = Math.max(0, Math.min(100, last.politicalPressure + ans.politicalShift))
  last.credibility = Math.max(0.15, Math.min(1, last.credibility + ans.credibilityShift))
  H[H.length - 1] = last
  return { ...game, history: H, presserLog: [...game.presserLog, { month: game.month - 1, question, answerId: ans.id }] }
}

export function addForecast(game: GameState, f: { inflation: number; unemployment: number; gdpGrowth: number; fedFunds: number }): GameState {
  return {
    ...game,
    forecasts: [
      ...game.forecasts,
      { madeAtMonth: game.month, horizonMonth: game.month + 12, ...f },
    ],
  }
}

export function forecastDue(game: GameState): boolean {
  return game.month % 12 === 0 && game.month < game.termMonths - 6 && !game.forecasts.some((f) => f.madeAtMonth === game.month)
}

export function monthLabel(game: GameState, m?: number): string {
  const mm = m ?? game.month
  const d = new Date(game.startYear, game.startMonthOfYear + mm)
  return d.toLocaleString('en-US', { month: 'long', year: 'numeric' })
}

export function currentState(game: GameState) {
  return game.history[game.history.length - 1]
}
