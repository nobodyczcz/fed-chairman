// Headless smoke test of the full game orchestration layer: plays every
// scenario end-to-end through meetings, pressers and scoring.
import { newGame, holdMeeting, answerPresser, addForecast, forecastDue, currentState } from '../src/engine/game'
import { computeScore, postMortem } from '../src/engine/scoring'
import { SCENARIOS } from '../src/engine/scenarios'
import type { GameState } from '../src/engine/types'

for (const sc of SCENARIOS) {
  let game: GameState = newGame(sc.id, 12345)
  while (!game.gameOver) {
    if (forecastDue(game)) {
      game = addForecast(game, { inflation: 2.5, unemployment: 4.2, gdpGrowth: 2, fedFunds: 4 })
    }
    const s = currentState(game)
    const move = game.published.corePceYoY > 2.5 ? 0.25 : game.published.unemployment > s.uStar + 0.5 ? -0.25 : 0
    const r = holdMeeting(game, { rateChange: move, qt: 'maintain', guidance: 'neutral', statementId: 'assess' })
    game = r.game
    if (!r.outcome.reaction || !r.outcome.reaction.why) throw new Error('missing market reaction')
    if (!r.outcome.presser.question || r.outcome.presser.answers.length !== 4) throw new Error('bad presser')
    game = answerPresser(game, r.outcome.presser.question, r.outcome.presser.answers[1])
  }
  const score = computeScore(game)
  const pm = postMortem(game)
  const s = currentState(game)
  if (!Number.isFinite(score.overall)) throw new Error('bad score')
  for (const [k, v] of Object.entries(s)) {
    if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`NaN in state field ${k}`)
  }
  console.log(
    `${sc.id.padEnd(18)} score=${String(score.overall).padStart(3)}  endInfl=${game.published.corePceYoY.toFixed(1)}%  endU=${game.published.unemployment.toFixed(1)}%  rate=${s.policyRate.toFixed(2)}%  events=${game.events.length}  pm=${pm.length}`,
  )
}
console.log('SMOKE OK')
