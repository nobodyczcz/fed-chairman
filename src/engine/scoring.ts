// Four-pillar scoring (prompt §21) + post-mortem analysis (prompt §29).
import { yoyOf, taylorRate } from './engine'
import type { EconState, GameState } from './types'

export interface Score {
  priceStability: number
  employment: number
  growth: number
  financialStability: number
  overall: number
  verdict: string
  details: string[]
}

export function computeScore(game: GameState): Score {
  const played = game.history.filter((s) => s.month >= 0)
  if (played.length === 0)
    return { priceStability: 0, employment: 0, growth: 0, financialStability: 0, overall: 0, verdict: '', details: [] }

  // yoy core PCE per month
  const coreYoY = played.map((_, i) => {
    const upto = game.history.slice(0, game.history.length - played.length + i)
    return yoyOf(upto, (h) => h.corePCE, played[i].corePCE)
  })

  // ── Price stability: distance from 2% + de-anchoring penalty ─────────────
  const avgMiss = avg(coreYoY.map((x) => Math.abs(x - 2)))
  const unanchoredMonths = played.filter((s) => s.inflExpLong > 3.2).length
  let priceStability = 100 - avgMiss * 26 - unanchoredMonths * 1.1
  const endYoY = coreYoY[coreYoY.length - 1]
  if (Math.abs(endYoY - 2) < 0.5) priceStability += 8 // landed it

  // ── Employment: unemployment vs natural rate ─────────────────────────────
  const avgUGap = avg(played.map((s) => Math.max(0, s.unemployment - s.uStar)))
  const peakU = Math.max(...played.map((s) => s.unemployment))
  let employment = 100 - avgUGap * 34 - Math.max(0, peakU - 6.5) * 7

  // ── Growth: recession months, deep recession ─────────────────────────────
  const recessionMonths = played.filter((s) => s.gdpGrowth < -0.3).length
  const deepMonths = played.filter((s) => s.gdpGrowth < -2.5).length
  let growth = 100 - recessionMonths * 2.6 - deepMonths * 3.5
  const avgGrowth = avg(played.map((s) => s.gdpGrowth - s.potentialGrowth))
  growth += Math.min(6, Math.max(-6, avgGrowth * 4))

  // ── Financial stability: stress, crises, bubbles ─────────────────────────
  const crisisMonths = played.filter((s) => s.inBankingCrisis).length
  const crunchMonths = played.filter((s) => s.inCreditCrunch).length
  const avgStress = avg(played.map((s) => s.bankStress))
  const maxDD = Math.min(...played.map((s) => s.spxDrawdown))
  // bubble: sustained equity growth far above nominal GDP
  const spxGrowth = (played[played.length - 1].spx / played[0].spx - 1) * 100
  const bubblePenalty = Math.max(0, spxGrowth - played.length * 0.9) * 0.25
  let financialStability =
    100 - crisisMonths * 5 - crunchMonths * 1.6 - Math.max(0, avgStress - 30) * 0.9 - Math.max(0, -maxDD - 25) * 0.7 - bubblePenalty

  priceStability = clamp(priceStability)
  employment = clamp(employment)
  growth = clamp(growth)
  financialStability = clamp(financialStability)
  const overall = Math.round(
    0.32 * priceStability + 0.28 * employment + 0.2 * growth + 0.2 * financialStability,
  )

  const details: string[] = []
  details.push(
    `Core PCE averaged ${(2 + (avg(coreYoY) - 2)).toFixed(1)}% (avg miss ${avgMiss.toFixed(1)}pp); ended at ${endYoY.toFixed(1)}%.`,
  )
  details.push(`Unemployment peaked at ${peakU.toFixed(1)}% vs. a natural rate near ${played[played.length - 1].uStar.toFixed(1)}%.`)
  if (recessionMonths > 0) details.push(`The economy spent ${recessionMonths} months in contraction${deepMonths > 0 ? `, ${deepMonths} of them severe` : ''}.`)
  else details.push('No recession occurred on your watch.')
  if (crisisMonths > 0) details.push(`A banking crisis raged for ${crisisMonths} months.`)
  if (unanchoredMonths > 6) details.push(`Long-run inflation expectations were de-anchored for ${unanchoredMonths} months — the costliest failure a central bank can allow.`)

  const verdict = buildVerdict(priceStability, employment, growth, financialStability, endYoY, peakU, crisisMonths)
  return { priceStability, employment, growth, financialStability, overall, verdict, details }
}

function buildVerdict(ps: number, em: number, gr: number, fs: number, endInfl: number, peakU: number, crisis: number): string {
  const overall = 0.32 * ps + 0.28 * em + 0.2 * gr + 0.2 * fs
  if (overall >= 85) return 'A masterclass. You read the lags, held your nerve, and delivered both mandates. History will remember this term as the benchmark.'
  if (overall >= 70) {
    if (ps > em) return `You restored price stability — but the bill was paid in jobs (unemployment peaked at ${peakU.toFixed(1)}%). Volcker would approve; Main Street may not.`
    return 'A solid term. The economy stayed near both mandates most of the time, though you left some scars.'
  }
  if (overall >= 50) {
    if (crisis > 0) return 'You fought inflation until the banking system cracked. The crisis you triggered undid much of what the tightening achieved.'
    if (endInfl > 3) return `Inflation never fully returned to target (ending at ${endInfl.toFixed(1)}%). The longer it lingers, the harder your successor's job becomes.`
    return 'A mixed record: you avoided catastrophe but repeatedly acted on today\'s data instead of tomorrow\'s economy.'
  }
  return 'A failed term. The lesson of the lags was learned too late — by the time your policy showed up in the data, it was already the wrong policy.'
}

// ── Post-mortem: identify the player's worst-timed decisions ───────────────
export interface PostMortemItem {
  month: number
  title: string
  body: string
}

export function postMortem(game: GameState): PostMortemItem[] {
  const items: PostMortemItem[] = []
  const H = game.history
  const offset = H.findIndex((s) => s.month === 0)

  for (const m of game.meetings) {
    const idx = offset + m.month
    const now = H[idx]
    const later = H[Math.min(H.length - 1, idx + 12)]
    if (!now || !later || m.month + 12 > H[H.length - 1].month) continue
    const coreNow = yoyOf(H.slice(0, idx), (h) => h.corePCE, now.corePCE)
    const coreLater = yoyOf(H.slice(0, offset + later.month), (h) => h.corePCE, later.corePCE)

    // overtightening: hiked while economy was already rolling over
    if (m.decision.rateChange >= 0.25 && later.unemployment > now.unemployment + 1.2 && coreLater < 2.6) {
      items.push({
        month: m.month,
        title: `Overtightening — the ${fmtMonth(game, m.month)} hike`,
        body: `You hiked ${Math.round(m.decision.rateChange * 100)}bp with core inflation at ${coreNow.toFixed(1)}% and unemployment at ${now.unemployment.toFixed(1)}%. Twelve months later inflation was ${coreLater.toFixed(1)}% but unemployment had climbed to ${later.unemployment.toFixed(1)}%. The disinflation was already in the pipeline from earlier tightening — this hike hit an economy that was rolling over. You underestimated the policy lag.`,
      })
    }
    // underreaction: eased/held while inflation later surged
    if (m.decision.rateChange <= 0 && coreLater > coreNow + 1.0 && coreLater > 3.5) {
      items.push({
        month: m.month,
        title: `Falling behind the curve — ${fmtMonth(game, m.month)}`,
        body: `You ${m.decision.rateChange < 0 ? `cut ${Math.round(-m.decision.rateChange * 100)}bp` : 'held'} with core inflation at ${coreNow.toFixed(1)}%. A year later it had risen to ${coreLater.toFixed(1)}%. Demand pressure and expectations were building beneath the surface — the data you were reacting to was already stale.`,
      })
    }
    // ignoring bank stress
    if (m.decision.rateChange > 0 && now.bankStress > 55 && later.inBankingCrisis) {
      items.push({
        month: m.month,
        title: `Hiking into a fragile banking system — ${fmtMonth(game, m.month)}`,
        body: `Bank stress was already at ${now.bankStress.toFixed(0)}/100 when you tightened further. The duration losses your hikes created eventually triggered the crisis. Financial stability is a precondition for both mandates, not a competing luxury.`,
      })
    }
  }
  if (items.length === 0) {
    items.push({
      month: 0,
      title: 'No major policy errors detected',
      body: 'The retrospective analysis found no decision that clearly backfired within 12 months. Either you read the lags well — or you got lucky. The model cannot tell the difference, and neither can history.',
    })
  }
  return items.slice(0, 4)
}

export function taylorGapSummary(game: GameState): string {
  const H = game.history
  const offset = H.findIndex((s) => s.month === 0)
  const played = H.slice(offset)
  const gaps = played.map((s, i) => {
    const yoy = yoyOf(H.slice(0, offset + i), (h) => h.corePCE, s.corePCE)
    return s.policyRate - taylorRate(s, yoy)
  })
  const m = avg(gaps)
  if (m > 0.6) return `On average you ran policy ${m.toFixed(1)}pp ABOVE the Taylor-rule guidance — a deliberately hawkish stance.`
  if (m < -0.6) return `On average you ran policy ${(-m).toFixed(1)}pp BELOW the Taylor-rule guidance — a deliberately dovish stance.`
  return 'On average you tracked the Taylor-rule guidance closely.'
}

function fmtMonth(game: GameState, m: number): string {
  const d = new Date(game.startYear, game.startMonthOfYear + m)
  return d.toLocaleString('en-US', { month: 'short', year: 'numeric' })
}
function avg(a: number[]): number {
  return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
}
function clamp(x: number): number {
  return Math.max(0, Math.min(100, Math.round(x)))
}
