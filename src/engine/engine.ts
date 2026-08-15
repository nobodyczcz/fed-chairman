// ─────────────────────────────────────────────────────────────────────────────
// Core Economic Engine. Pure function of (history, decision, rng) → next state.
//
// Causal chain implemented (prompt §32):
//   Policy Rate → Financial Conditions → C / I / Housing → Aggregate Demand
//   → Output Gap → Labor Market → Wage Growth → Inflation → Expectations
//   → Future Inflation
// with exogenous supply / demand / financial / global / productivity / fiscal
// shocks, and DISTRIBUTED LAGS: today's data reflects yesterday's policy.
//
// Simplifications (stated explicitly, per prompt §38):
// - Monthly annualized component inflation rates; YoY ≈ mean of last 12
//   monthly annualized rates (exact under log-approx, close enough here).
// - One FOMC meeting per month instead of 8/year, to keep turn pacing simple.
// - Rest of world is a single aggregate "foreign rate" + global shock.
// ─────────────────────────────────────────────────────────────────────────────
import { P } from './params'
import { RNG } from './rng'
import { stepMarkets, buildReaction } from './market'
import { decayShocks, drawEvents } from './shocks'
import type { EconEvent, EconState, MarketReaction, PolicyDecision } from './types'

export interface StepResult {
  next: EconState
  events: EconEvent[]
  reaction: MarketReaction | null
  surprise: number
}

export function stepMonth(
  hist: EconState[],
  decision: PolicyDecision | null,
  rng: RNG,
  presserPathShift = 0,
  presserInflExpShift = 0,
): StepResult {
  const prev = hist[hist.length - 1]
  const month = prev.month + 1

  // ── 0. Policy decision applies ───────────────────────────────────────────
  const policyRate = Math.max(0, Math.min(12, prev.policyRate + (decision?.rateChange ?? 0)))
  const qt = decision?.qt ?? prev.qt
  const guidance = decision?.guidance ?? prev.guidance

  // ── 1. Exogenous shocks: decay + new random events ───────────────────────
  let shocks = decayShocks(prev.shocks)
  const drawn = drawEvents({ ...prev, shocks }, rng, month)
  shocks = drawn.shocks
  const events = drawn.events

  // ── 2. Latent structure: productivity, r*, u*, potential ────────────────
  const productivityTrend = clamp(0.55 + 0.9 * shocks.productivity + rng.normal(0, 0.015), -0.5, 2.5)
  const potentialGrowth = P.potential_growth_base + productivityTrend
  const rStar = clamp(
    0.985 * prev.rStar + 0.015 * (P.rstar_base + P.rstar_prod_coef * productivityTrend + 0.3 * shocks.fiscal) +
      rng.normal(0, P.rstar_drift_sd),
    -0.5,
    2.5,
  )
  // the staff estimate is sticky and noisy — the Fed never sees true r*
  const rStarEstimate = clamp(
    0.93 * prev.rStarEstimate + 0.07 * (rStar + rng.normal(0, P.rstar_estimate_noise)),
    -0.5,
    3,
  )
  const uStar = clamp(prev.uStar + rng.normal(0, P.ustar_drift_sd) - 0.01 * shocks.productivity, 3.4, 5.6)

  // ── 3. Markets react (fast channel) ──────────────────────────────────────
  const mkt = stepMarkets(prev, hist, decision, policyRate, rng, presserPathShift)

  // ── 4. Policy stance (slow channel input) ────────────────────────────────
  const rateGap = policyRate - prev.inflExpShort - rStar
  const stance = P.stance_w_rategap * rateGap + P.stance_w_fci * mkt.fci

  // distributed-lag sum over past stances — THE policy lag mechanism
  let lagged = 0
  for (let k = 0; k < P.policyLagKernel.length; k++) {
    const idx = hist.length - 1 - k
    const st = idx >= 0 ? hist[idx].stance : hist[0].stance
    lagged += P.policyLagKernel[k] * st
  }

  // housing: separate faster kernel on real mortgage burden
  let mortLagged = 0
  for (let k = 0; k < P.housingLagKernel.length; k++) {
    const idx = hist.length - 1 - k
    const h = idx >= 0 ? hist[idx] : hist[0]
    mortLagged += P.housingLagKernel[k] * (h.mortgageRate - h.inflExpShort - h.rStar - 2.4)
  }

  // ── 5. Demand components (annualized growth rates) ───────────────────────
  const crunchHit = prev.inCreditCrunch ? P.credit_crunch_demand_hit : 0
  const wealth =
    0.028 * clamp(ret12(hist, (h) => h.spx), -40, 40) * 0.1 + 0.03 * clamp(prev.homePriceGrowth, -12, 15) * 0.1

  const realIncome = prev.wageGrowth - prev.headlineCPI
  const consumptionGrowth = smooth(
    prev.consumptionGrowth,
    potentialGrowth +
      0.55 * shocks.demand +
      0.5 * shocks.fiscal +
      wealth +
      0.3 * realIncome +
      0.012 * (prev.confidence - 100) -
      0.85 * P.stance_to_demand * lagged -
      0.5 * crunchHit +
      rng.normal(0, P.demand_noise_sd * 0.7),
    0.45,
  )

  const investmentGrowth = smooth(
    prev.investmentGrowth,
    potentialGrowth +
      1.3 * shocks.demand +
      0.6 * shocks.global -
      1.5 * P.stance_to_demand * lagged -
      0.9 * (prev.creditSpread - P.credit_spread_base) -
      1.6 * crunchHit +
      0.4 * productivityTrend +
      rng.normal(0, P.demand_noise_sd * 1.6),
    0.4,
  )

  const residentialGrowth = smooth(
    prev.residentialGrowth,
    1.2 - P.mortgage_to_housing * mortLagged + 0.5 * shocks.demand + 0.3 * prev.homePriceGrowth * 0.1 - crunchHit +
      rng.normal(0, P.demand_noise_sd * 2.2),
    0.35,
  )

  const govGrowth = smooth(prev.govGrowth, 1.6 + 2.2 * shocks.fiscal + rng.normal(0, 0.4), 0.3)
  const netExportsContrib = smooth(
    prev.netExportsContrib,
    -0.045 * (prev.dxy - 100) + 0.35 * shocks.global + rng.normal(0, 0.2),
    0.3,
  )

  // GDP = C + I + G + NX with rough US expenditure weights
  const demandGrowth =
    0.68 * consumptionGrowth + 0.135 * investmentGrowth + 0.04 * residentialGrowth + 0.175 * govGrowth +
    netExportsContrib

  const gdpGrowth = smooth(prev.gdpGrowth, demandGrowth, 0.5)
  const outputGap = clamp(
    P.outputgap_persistence * prev.outputGap + (demandGrowth - potentialGrowth) / 12,
    -9,
    7,
  )
  const outputGapEstimate = clamp(
    0.85 * prev.outputGapEstimate + 0.15 * (outputGap + rng.normal(0, 0.6)),
    -10,
    8,
  )

  // consumer confidence: jobs + inflation pain + stocks
  const confidence = clamp(
    0.9 * prev.confidence +
      0.1 * (100 + 6 * (uStar - prev.unemployment) - 4.5 * Math.max(0, prev.headlineCPI - 3) + 0.12 * mkt.spxDrawdown) +
      rng.normal(0, 1.2),
    45,
    135,
  )

  // ── 6. Labor market (asymmetric Okun with inertia) ───────────────────────
  const targetU = uStar - P.okun_coef * outputGap
  const speed = targetU > prev.unemployment ? P.u_adjust_up : P.u_adjust_down
  const crisisKick = prev.inCreditCrunch ? 0.06 : 0
  const unemployment = clamp(
    prev.unemployment + speed * (targetU - prev.unemployment) + crisisKick + rng.normal(0, P.u_noise_sd),
    2.8,
    14,
  )
  const du = unemployment - prev.unemployment
  const payrolls = P.laborforce_monthly_growth_k - du * P.payroll_per_ugap + 25 * outputGap + rng.normal(0, P.payroll_noise_sd)
  const tightness = uStar - unemployment
  const jobOpenings = clamp(0.9 * prev.jobOpenings + 0.1 * (1.1 + 0.55 * outputGap) + rng.normal(0, 0.03), 0.3, 2.6)
  const hiringRate = clamp(3.8 + 0.35 * outputGap + rng.normal(0, 0.05), 2.4, 5.5)
  const layoffRate = clamp(1.05 - 0.12 * outputGap + (prev.inCreditCrunch ? 0.25 : 0) + rng.normal(0, 0.04), 0.7, 3)
  const participation = clamp(
    prev.participation + 0.01 * (62.6 - prev.participation) + 0.004 * outputGap + rng.normal(0, 0.03),
    60,
    64.5,
  )

  // ── 7. Wages: expectations + Phillips (tightness) + productivity ─────────
  const wageGrowth = clamp(
    P.wage_persistence * prev.wageGrowth +
      (1 - P.wage_persistence) *
        (prev.inflExpShort + productivityTrend + P.wage_phillips * tightness + P.wage_openings_coef * (jobOpenings - 1.1)) +
      rng.normal(0, 0.09),
    0.5,
    9,
  )

  // ── 8. Inflation components (monthly annualized) ─────────────────────────
  // services ex shelter: unit labor costs + demand + expectations
  const ulc = wageGrowth - productivityTrend
  const svcInflation = clamp(
    P.svc_persistence * prev.svcInflation +
      (1 - P.svc_persistence) * (0.55 * prev.inflExpShort + P.svc_wage_passthrough * ulc) +
      P.svc_gap_coef * outputGap * (1 - P.svc_persistence) * 4 +
      rng.normal(0, P.svc_noise_sd),
    -1,
    12,
  )

  // shelter: follows home-price growth with ~14-month lag, very sticky
  const lagIdx = hist.length - P.shelter_hp_lag
  const laggedHp = avg(
    hist.slice(Math.max(0, lagIdx - 4), Math.max(1, lagIdx + 2)).map((h) => h.homePriceGrowth),
  )
  const shelterInflation = clamp(
    P.shelter_persistence * prev.shelterInflation +
      (1 - P.shelter_persistence) * (1.4 + P.shelter_hp_passthrough * laggedHp * 2.2) +
      rng.normal(0, P.shelter_noise_sd),
    -2,
    12,
  )

  // core goods: supply shocks + dollar + mild demand
  const goodsInflation = clamp(
    P.goods_persistence * prev.goodsInflation +
      (1 - P.goods_persistence) *
        (P.goods_meanrev_to + P.goods_supply_coef * shocks.supply + P.goods_dollar_coef * (prev.dxy - 100) +
          P.goods_gap_coef * outputGap) +
      rng.normal(0, P.goods_noise_sd),
    -4,
    12,
  )

  const energyInflation = clamp(
    (1 - P.energy_meanrev) * prev.energyInflation +
      P.energy_meanrev * (1.5 + P.energy_supply_coef * shocks.supply) +
      rng.normal(0, P.energy_noise_sd),
    -25,
    40,
  )

  const corePCE = P.pce_w_svc * svcInflation + P.pce_w_shelter * shelterInflation + P.pce_w_goods * goodsInflation
  const coreCPI = P.cpi_w_svc * svcInflation + P.cpi_w_shelter * shelterInflation + P.cpi_w_goods * goodsInflation
  const headlinePCE = (1 - P.headline_energy_weight) * corePCE + P.headline_energy_weight * energyInflation
  const headlineCPI = (1 - P.headline_energy_weight) * coreCPI + P.headline_energy_weight * energyInflation

  // ── 9. Expectations & credibility ────────────────────────────────────────
  const coreYoY = yoyOf(hist, (h) => h.corePCE, corePCE)
  const miss = Math.abs(coreYoY - 2)
  let credibility = clamp(
    prev.credibility + (miss < 0.7 ? P.credibility_gain : miss > 1.8 ? -P.credibility_loss * (miss / 2) : 0),
    0.15,
    1,
  )
  const inflExpShort = clamp(
    prev.inflExpShort +
      P.exp_adapt * (0.65 * coreYoY + 0.35 * headlineCPI - prev.inflExpShort) +
      P.exp_anchor_pull * credibility * (2 - prev.inflExpShort) +
      presserInflExpShift +
      rng.normal(0, 0.04),
    0.5,
    9,
  )
  const inflExpLong = clamp(
    prev.inflExpLong +
      P.longexp_adapt * (inflExpShort - prev.inflExpLong) * (1.6 - credibility) +
      0.008 * credibility * (2 - prev.inflExpLong),
    1.2,
    7,
  )

  // ── 10. Housing market ───────────────────────────────────────────────────
  const realMortBurden = mkt.mortgageRate - inflExpShort - 2.2
  // lock-in: when outstanding mortgages are far below market rate, supply dries up
  const lockin = Math.max(0, mkt.mortgageRate - prev.avgLockedMortgage - 0.75)
  const homePriceGrowth = clamp(
    P.hp_momentum * prev.homePriceGrowth +
      (1 - P.hp_momentum) * (2.2 + P.hp_affordability * realMortBurden + 0.5 * shocks.demand) +
      P.hp_lockin_coef * lockin +
      (prev.inCreditCrunch ? -2.2 : 0) +
      rng.normal(0, P.hp_noise_sd),
    -18,
    22,
  )
  const homePriceIdx = prev.homePriceIdx * (1 + homePriceGrowth / 1200)
  const housingStarts = clamp(
    0.88 * prev.housingStarts + 0.12 * (1.45 - 0.11 * realMortBurden + 0.04 * shocks.demand) + rng.normal(0, 0.02),
    0.5,
    2.3,
  )
  const avgLockedMortgage =
    prev.avgLockedMortgage + 0.012 * (mkt.mortgageRate - prev.avgLockedMortgage) // slow refi churn

  // ── 11. Banking system ───────────────────────────────────────────────────
  const d10 = mkt.y10 - prev.y10
  let bankDurationLoss = clamp(
    prev.bankDurationLoss * (1 - P.bank_loss_amortize) + Math.max(0, d10) * P.bank_duration_loss,
    0,
    12,
  )
  if (qt === 'qe') bankDurationLoss = Math.max(0, bankDurationLoss - 0.12) // QE restores bond prices
  const defaults = clamp(
    0.88 * prev.defaults + 0.12 * (0.8 + P.bank_default_u_coef * Math.max(0, unemployment - uStar) + 0.3 * (mkt.creditSpread - P.credit_spread_base)),
    0.3,
    9,
  )
  const bankCapital = clamp(
    prev.bankCapital + P.bank_earnings_rebuild * 0.1 - 0.35 * (bankDurationLoss - prev.bankDurationLoss) - 0.09 * (defaults - 1),
    2,
    16,
  )
  let bankStress = clamp(
    0.8 * prev.bankStress +
      0.2 * (12 + 9 * bankDurationLoss + 8 * (defaults - 1) + 4 * Math.max(0, 10.5 - bankCapital) * 2 + Math.max(0, shocks.financial) * 45 + (qt === 'qt' ? 4 : qt === 'qe' ? -8 : 0)),
    0,
    100,
  )

  // crisis dynamics
  let inBankingCrisis = prev.inBankingCrisis
  let inCreditCrunch = prev.inCreditCrunch
  if (!inBankingCrisis && bankStress > P.bank_stress_crisis_threshold && rng.chance(0.28)) {
    inBankingCrisis = true
    inCreditCrunch = true
    shocks.financial += 0.9
    events.push({
      id: `bank-failure-${month}`,
      month,
      title: 'BANK FAILURE — Regional Lender Collapses',
      body: 'Deposit flight has toppled a major regional bank sitting on large unrealized bond losses. Interbank funding is freezing and credit officers are pulling lines. A credit crunch is now hitting the economy on top of your policy stance. Cutting rates and/or QE (liquidity support) can stem the panic — but may reignite inflation.',
      category: 'banking',
      severity: 'crisis',
    })
  } else if (inBankingCrisis) {
    // crisis heals if policy eases forcefully or stress subsides
    const easing = (qt === 'qe' ? 18 : 0) + Math.max(0, -(decision?.rateChange ?? 0)) * 40
    bankStress = clamp(bankStress - easing * 0.35, 0, 100)
    if (bankStress < 45) {
      inBankingCrisis = false
      events.push({
        id: `bank-stable-${month}`,
        month,
        title: 'Banking System Stabilizes',
        body: 'Deposit outflows have stopped and funding markets are functioning again. The credit crunch will fade over coming months, but lending standards remain tight.',
        category: 'banking',
        severity: 'info',
      })
    }
  }
  if (inCreditCrunch && !inBankingCrisis && bankStress < 38 && rng.chance(0.3)) inCreditCrunch = false

  const creditGrowth = clamp(
    0.9 * prev.creditGrowth + 0.1 * (4.5 + 1.1 * outputGap - 1.4 * (mkt.creditSpread - P.credit_spread_base) - (inCreditCrunch ? 6 : 0) - 0.6 * Math.max(0, bankStress - 40) / 10),
    -8,
    14,
  )

  // ── 12. Political pressure ───────────────────────────────────────────────
  let pp = prev.politicalPressure * P.political_decay
  if (unemployment > 5.5) pp += (unemployment - 5.5) * 2.4
  if (headlineCPI > 4.5) pp += (yoyOf(hist, (h) => h.headlineCPI, headlineCPI) - 4.5) * 1.8
  if (mkt.spxDrawdown < -18) pp += (-mkt.spxDrawdown - 18) * 0.35
  if (mkt.mortgageRate > 7) pp += (mkt.mortgageRate - 7) * 1.2
  const politicalPressure = clamp(pp, 0, 100)
  if (politicalPressure > 70 && prev.politicalPressure <= 70) {
    events.push({
      id: `political-${month}`,
      month,
      title: 'Political Pressure Mounts',
      body: 'Congressional hearings are scheduled and the White House is publicly questioning Fed policy. Independence is being tested — caving to pressure damages credibility; ignoring the real pain behind it has costs too.',
      category: 'political',
      severity: 'warning',
    })
  }

  const next: EconState = {
    month,
    policyRate,
    qt,
    guidance,
    rStar,
    rStarEstimate,
    uStar,
    productivityTrend,
    potentialGrowth,
    outputGap,
    outputGapEstimate,
    gdpGrowth,
    consumptionGrowth,
    investmentGrowth,
    residentialGrowth,
    govGrowth,
    netExportsContrib,
    confidence,
    unemployment,
    payrolls,
    jobOpenings,
    wageGrowth,
    participation,
    hiringRate,
    layoffRate,
    svcInflation,
    shelterInflation,
    goodsInflation,
    energyInflation,
    corePCE,
    coreCPI,
    headlinePCE,
    headlineCPI,
    inflExpShort,
    inflExpLong,
    credibility,
    mktExpectedRate12m: mkt.mktExpectedRate12m,
    y3m: mkt.y3m,
    y2: mkt.y2,
    y5: mkt.y5,
    y10: mkt.y10,
    y30: mkt.y30,
    termPremium10: mkt.termPremium10,
    mortgageRate: mkt.mortgageRate,
    creditSpread: mkt.creditSpread,
    spx: mkt.spx,
    spxDrawdown: mkt.spxDrawdown,
    dxy: mkt.dxy,
    vix: mkt.vix,
    gold: mkt.gold,
    homePriceGrowth,
    homePriceIdx,
    housingStarts,
    avgLockedMortgage,
    bankCapital,
    bankDurationLoss,
    creditGrowth,
    defaults,
    bankStress,
    inCreditCrunch,
    inBankingCrisis,
    politicalPressure,
    fci: mkt.fci,
    stance,
    foreignRate: mkt.foreignRate,
    spxPeak: mkt.spxPeak,
    shocks,
  }

  const reaction = decision ? buildReaction(prev, mkt, decision, hist) : null
  return { next, events, reaction, surprise: mkt.surprise }
}

// Taylor rule shown as POLICY GUIDANCE (prompt §13) — uses estimates, not truth
export function taylorRate(s: EconState, coreYoY: number): number {
  return Math.max(0, s.rStarEstimate + coreYoY + 0.5 * (coreYoY - 2) + 0.5 * s.outputGapEstimate)
}

// ── helpers ────────────────────────────────────────────────────────────────
export function yoyOf(hist: EconState[], f: (s: EconState) => number, current: number): number {
  const vals = hist.slice(Math.max(0, hist.length - 11)).map(f)
  vals.push(current)
  return avg(vals)
}
export function annualized(hist: EconState[], f: (s: EconState) => number, months: number): number {
  return avg(hist.slice(Math.max(0, hist.length - months)).map(f))
}
function ret12(hist: EconState[], f: (s: EconState) => number): number {
  if (hist.length < 13) return 0
  const now = f(hist[hist.length - 1])
  const then = f(hist[hist.length - 13])
  return (now / then - 1) * 100
}
function smooth(prev: number, target: number, w: number): number {
  return (1 - w) * prev + w * target
}
function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x))
}
function avg(a: number[]): number {
  return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
}
