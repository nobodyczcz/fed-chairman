// Financial market block: the market trades the EXPECTED FUTURE POLICY PATH,
// not the current rate. Yields come from an expectations-hypothesis term
// structure plus a term premium; equities from earnings + discount rates.
import { P } from './params'
import { RNG } from './rng'
import type { EconState, MarketReaction, PolicyDecision } from './types'

// The market's own Taylor-ish forecast of where policy "should" be in ~12
// months, formed from observable momentum (not the true state).
export function marketForwardRate(s: EconState, hist: EconState[]): number {
  const n = hist.length
  // market's inflation forecast: 3m-annualized core blended with expectations
  const recent = avg(hist.slice(Math.max(0, n - 3)).map((h) => h.corePCE))
  const inflFc = 0.55 * recent + 0.45 * s.inflExpShort
  // market's growth read: payroll & GDP momentum → crude gap estimate
  const payrollMom = avg(hist.slice(Math.max(0, n - 4)).map((h) => h.payrolls))
  const gapEst = s.outputGapEstimate + (payrollMom - P.laborforce_monthly_growth_k) / 500
  const rStarMkt = s.rStarEstimate
  let fwd = rStarMkt + inflFc + 0.6 * (inflFc - 2) + 0.4 * gapEst
  // in crises the market front-runs cuts aggressively
  if (s.bankStress > 55) fwd -= (s.bankStress - 55) / 12
  if (s.inBankingCrisis) fwd -= 1.5
  return Math.max(0, fwd)
}

export function expectedMove(prev: EconState, hist: EconState[]): number {
  const fwd = marketForwardRate(prev, hist)
  const gap = fwd - prev.policyRate
  const g = prev.guidance === 'hawkish' ? 0.15 : prev.guidance === 'dovish' ? -0.15 : 0
  const raw = 0.4 * gap + g
  const q = Math.round(raw / 0.25) * 0.25
  return Math.max(-0.5, Math.min(0.5, q))
}

export interface MarketStep {
  mktExpectedRate12m: number
  y3m: number
  y2: number
  y5: number
  y10: number
  y30: number
  termPremium10: number
  mortgageRate: number
  creditSpread: number
  spx: number
  spxPeak: number
  spxDrawdown: number
  spxReturn: number
  dxy: number
  vix: number
  gold: number
  foreignRate: number
  fci: number
  surprise: number
}

export function stepMarkets(
  prev: EconState,
  hist: EconState[],
  decision: PolicyDecision | null,
  newPolicyRate: number,
  rng: RNG,
  presserPathShift: number,
): MarketStep {
  const fwd = marketForwardRate(prev, hist)

  // policy surprise vs what was priced
  const expMove = decision ? expectedMove(prev, hist) : 0
  const actMove = decision ? decision.rateChange : 0
  const surprise = actMove - expMove

  // guidance shifts the expected path even with no rate change
  const gShift = decision
    ? decision.guidance === 'hawkish'
      ? P.guidance_shift
      : decision.guidance === 'dovish'
        ? -P.guidance_shift
        : 0
    : 0

  let mktExp = prev.mktExpectedRate12m
  mktExp += P.mkt_exp_adapt * (fwd - mktExp)
  mktExp += 0.55 * surprise + gShift + presserPathShift
  mktExp = Math.max(0, mktExp)

  // long-run nominal anchor
  const longNominal = prev.rStarEstimate + prev.inflExpLong

  // inflation uncertainty: dispersion of recent core prints
  const recent = hist.slice(Math.max(0, hist.length - 12)).map((h) => h.corePCE)
  const uncert = stdev(recent)

  let tp10 =
    P.tp10_base +
    (prev.qt === 'qt' ? P.tp_qt_coef : prev.qt === 'qe' ? -P.tp_qt_coef * 1.4 : 0) +
    P.tp_infl_uncert_coef * uncert +
    rng.normal(0, 0.05)
  // flight to quality compresses term premium in stress
  if (prev.vix > 26) tp10 -= (prev.vix - 26) * 0.02
  tp10 = Math.max(-0.6, Math.min(1.8, tp10))

  const y3m = Math.max(0.02, newPolicyRate + 0.04 + 0.3 * (mktExp > newPolicyRate ? 0.1 : -0.1))
  // 2y: average expected policy over 2y (year1 = mktExp path, year2 decays to long run)
  const yr1 = (newPolicyRate + mktExp) / 2
  const yr2 = mktExp + 0.45 * (longNominal - mktExp)
  const y2 = Math.max(0.05, (yr1 + yr2) / 2 + 0.12)
  const y10 = Math.max(0.3, 0.32 * yr2 + 0.68 * longNominal + tp10)
  const y5 = (y2 + y10) / 2 + 0.05
  const y30 = y10 + 0.3 + 0.25 * uncert

  // credit spreads: widen with weak growth, bank stress, risk-off
  const growthWeak = Math.max(0, 1.0 - prev.gdpGrowth)
  let creditSpread =
    P.credit_spread_base +
    0.35 * growthWeak +
    prev.bankStress / 40 +
    Math.max(0, prev.shocks.financial) * 1.6 +
    rng.normal(0, 0.07)
  if (prev.inCreditCrunch) creditSpread += 1.2
  creditSpread = Math.max(0.6, Math.min(9, creditSpread))

  const mortgageRate = Math.max(
    1.5,
    y10 + P.mortgage_spread_base + 0.25 * (prev.qt === 'qt' ? 1 : 0) + 0.2 * (uncert - 0.4),
  )

  // ── Equities: earnings expectations + discount rate + risk appetite ──────
  const nominalGrowth = prev.gdpGrowth + prev.corePCE
  const earningsGrowth = 3 + P.spx_earnings_beta * (prev.gdpGrowth - prev.potentialGrowth) + 0.3 * (nominalGrowth - 4)
  const d10 = y10 - prev.y10
  const dSpread = creditSpread - prev.creditSpread
  let ret =
    0.5 +
    (earningsGrowth - 4) / 9 -
    P.spx_rate_duration * d10 -
    P.spx_spread_beta * dSpread * 0.55 -
    0.9 * Math.max(0, surprise) * 4 +
    1.6 * Math.max(0, -surprise) * 2 +
    rng.normal(0, P.spx_noise_sd)
  if (prev.inBankingCrisis) ret -= 3.5
  if (prev.shocks.financial > 0.4) ret -= prev.shocks.financial * 3
  // valuation gravity: extended rallies mean-revert a little
  const ddPrev = (prev.spx / prev.spxPeak - 1) * 100
  if (ddPrev > -2 && prev.spx / 4700 > 1.45) ret -= 0.6
  ret = Math.max(-24, Math.min(15, ret))
  const spx = Math.max(800, prev.spx * (1 + ret / 100))
  const spxPeak = Math.max(prev.spxPeak, spx)
  const spxDrawdown = (spx / spxPeak - 1) * 100

  // ── VIX ──────────────────────────────────────────────────────────────────
  let vixTarget =
    13.5 +
    Math.max(0, -ret) * 1.7 +
    prev.bankStress / 6 +
    Math.max(0, prev.shocks.financial) * 14 +
    Math.abs(surprise) * 10
  let vix = 0.72 * prev.vix + 0.28 * vixTarget + rng.normal(0, 1.1)
  vix = Math.max(10.5, Math.min(80, vix))

  // ── Dollar: rate differentials + risk appetite ───────────────────────────
  let foreignRate = prev.foreignRate
  // rest of world loosely follows US cycle with lag + own dynamics
  foreignRate += 0.03 * (newPolicyRate * 0.6 + 1.0 - foreignRate) + 0.15 * prev.shocks.global * 0.1
  foreignRate = Math.max(-0.5, foreignRate)
  const rateDiffChange = y2 - prev.y2 - (foreignRate - prev.foreignRate)
  let dxyRet =
    P.dxy_rate_diff_beta * rateDiffChange +
    P.dxy_riskoff_beta * ((vix - 18) / 30) -
    P.dxy_meanrev * (prev.dxy - 100) +
    rng.normal(0, P.dxy_noise_sd)
  const dxy = Math.max(70, Math.min(140, prev.dxy * (1 + dxyRet / 100)))

  // ── Gold: real yields + risk-off ─────────────────────────────────────────
  const realY10 = y10 - prev.inflExpLong
  const dReal = realY10 - (prev.y10 - prev.inflExpLong)
  const goldRet = -3.2 * dReal + ((vix - 18) / 30) * 1.2 + 0.25 + rng.normal(0, 1.6)
  const gold = Math.max(900, prev.gold * (1 + goldRet / 100))

  // ── Financial conditions index (+ = tight), z-ish scale ──────────────────
  const spx12 = hist.length >= 12 ? (spx / hist[hist.length - 12].spx - 1) * 100 : ret * 6
  // −0.18 is a steady-state recentering so FCI ≈ 0 when policy is at neutral
  // (spreads/term premia sit above their floors even in equilibrium)
  const fci =
    P.fci_w_realrate * (y2 - prev.inflExpShort - prev.rStar) +
    P.fci_w_spread * (creditSpread - P.credit_spread_base) +
    P.fci_w_equity * (-spx12 / 14) +
    P.fci_w_dollar * ((dxy - 100) / 8) +
    P.fci_w_mortgage * (mortgageRate - prev.inflExpShort - 3.2) -
    0.18

  return {
    mktExpectedRate12m: mktExp,
    y3m,
    y2,
    y5,
    y10,
    y30,
    termPremium10: tp10,
    mortgageRate,
    creditSpread,
    spx,
    spxPeak,
    spxDrawdown,
    spxReturn: ret,
    dxy,
    vix,
    gold,
    foreignRate,
    fci,
    surprise,
  }
}

// Narrative for how markets read the decision — allows "hike but yields fall"
export function buildReaction(
  prev: EconState,
  m: MarketStep,
  decision: PolicyDecision,
  hist: EconState[],
): MarketReaction {
  const d2y = m.y2 - prev.y2
  const d10y = m.y10 - prev.y10
  const dspx = m.spxReturn
  const ddxy = (m.dxy / prev.dxy - 1) * 100
  const fwd = marketForwardRate(prev, hist)
  const hiked = decision.rateChange > 0
  const cut = decision.rateChange < 0

  let why: string
  let tone: MarketReaction['tone'] = 'mixed'
  if (hiked && m.mktExpectedRate12m < prev.policyRate + decision.rateChange) {
    why = `You hiked ${Math.round(decision.rateChange * 100)}bp, but markets are pricing this as near the end of the cycle — the expected path 12 months out (${m.mktExpectedRate12m.toFixed(2)}%) sits below the new policy rate. Forward-looking traders are buying duration.`
    tone = dspx > 0 ? 'bullish' : 'mixed'
  } else if (hiked && m.surprise > 0) {
    why = `The ${Math.round(decision.rateChange * 100)}bp hike was more than markets had priced (surprise +${Math.round(m.surprise * 100)}bp). The expected policy path repriced higher, hitting rate-sensitive assets.`
    tone = 'bearish'
  } else if (cut && dspx < 0) {
    why = `You cut rates, yet equities fell — the market reads the cut as confirmation that the economy is deteriorating faster than the Fed can offset. Growth fear is dominating the discount-rate relief.`
    tone = 'bearish'
  } else if (cut) {
    why = `The ${Math.round(-decision.rateChange * 100)}bp cut eased financial conditions. With the expected path now lower, risk assets rallied and the dollar softened.`
    tone = 'bullish'
  } else if (decision.guidance === 'hawkish') {
    why = `Rates were unchanged, but the hawkish statement language lifted the expected policy path — the market trades your words, not just your rate.`
    tone = d2y > 0.05 ? 'bearish' : 'mixed'
  } else if (decision.guidance === 'dovish') {
    why = `Rates were unchanged, but the dovish language pulled the expected path lower. Easier expected policy is easing financial conditions today.`
    tone = 'bullish'
  } else {
    const drift = fwd - prev.policyRate
    why =
      Math.abs(m.surprise) < 0.05
        ? `The decision matched market pricing almost exactly. Trading is driven by the data flow instead — the market's own forward rate estimate is ${fwd.toFixed(2)}%${drift < -0.3 ? ', well below the current rate: cuts are being priced in' : drift > 0.3 ? ', above the current rate: more tightening is priced' : ''}.`
        : `A ${Math.round(m.surprise * 100)}bp surprise vs. expectations repriced the curve.`
    tone = dspx > 0.5 ? 'bullish' : dspx < -0.5 ? 'bearish' : 'mixed'
  }
  return { tone, d2y, d10y, dspx, ddxy, why }
}

function avg(a: number[]): number {
  return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
}
function stdev(a: number[]): number {
  if (a.length < 2) return 0.4
  const m = avg(a)
  return Math.sqrt(avg(a.map((x) => (x - m) * (x - m))))
}
