// Scenario definitions (prompt §22). Each scenario seeds a 24-month synthetic
// pre-history (so lag kernels, YoY calculations and charts work from turn 1)
// plus initial shock states that define the macro problem the player inherits.
//
// Simplification: pre-history is generated as "steady state at the initial
// condition + noise" rather than a full simulated past — adequate because the
// lag kernels only need the recent policy stance path, which we set explicitly.
import { RNG } from './rng'
import type { EconState, QTStance, ShockState } from './types'

export interface Scenario {
  id: string
  name: string
  tagline: string
  briefing: string // chairman's briefing memo (what you inherit)
  objective: string
  startYear: number
  termMonths: number
  difficulty: 1 | 2 | 3
  init: ScenarioInit
}

export interface ScenarioInit {
  policyRate: number
  qt: QTStance
  // inflation components (monthly annualized, roughly = YoY at steady state)
  svc: number
  shelter: number
  goods: number
  energy: number
  unemployment: number
  uStar: number
  outputGap: number
  gdpGrowth: number
  inflExpShort: number
  inflExpLong: number
  credibility: number
  rStar: number
  productivityTrend: number
  spx: number
  dxy: number
  vix: number
  homePriceGrowth: number
  bankCapital: number
  bankStress: number
  bankDurationLoss: number
  wageGrowth: number
  mktExpectedRate12m: number
  avgLockedMortgage: number
  shocks: Partial<ShockState>
  // recent policy path: rate 24 months ago → now, linear (drives lag kernel)
  ratePathStart: number
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'soft-landing',
    name: 'SOFT LANDING',
    tagline: 'Inflation 4.5% · Unemployment 4.0% · GDP +2.5%',
    briefing:
      'You inherit an economy running hot after a demand boom. Core inflation is 4.5% and sticky in services; the labor market is tight with wage growth near 5%. Policy is only mildly restrictive. The market believes you can land this plane. Every previous chairman who believed that too tightened until something broke.',
    objective: 'Bring core PCE back to ~2% WITHOUT causing a recession or a financial accident.',
    startYear: 2026,
    termMonths: 48,
    difficulty: 1,
    init: {
      policyRate: 4.5,
      qt: 'qt',
      svc: 5.0,
      shelter: 5.5,
      goods: 2.2,
      energy: 4,
      unemployment: 4.0,
      uStar: 4.2,
      outputGap: 1.3,
      gdpGrowth: 2.5,
      inflExpShort: 3.4,
      inflExpLong: 2.5,
      credibility: 0.72,
      rStar: 0.9,
      productivityTrend: 0.6,
      spx: 5200,
      dxy: 103,
      vix: 15,
      homePriceGrowth: 5,
      bankCapital: 11.5,
      bankStress: 22,
      bankDurationLoss: 1.2,
      wageGrowth: 4.9,
      mktExpectedRate12m: 4.1,
      avgLockedMortgage: 4.1,
      shocks: { demand: 0.35 },
      ratePathStart: 1.0,
    },
  },
  {
    id: 'stagflation',
    name: 'STAGFLATION',
    tagline: 'Inflation 7% · Unemployment 6% · GDP 0%',
    briefing:
      'An oil shock and broken supply chains have pushed inflation to 7% while growth has stalled and unemployment is already elevated at 6%. This is the nightmare: the Phillips curve offers you no free lunch. Hiking crushes an already-weak labor market; easing feeds an inflation that is partly supply-driven and will not fully respond to rates anyway.',
    objective: 'Restore price stability without a depression. Decide which mandate failure you can live with.',
    startYear: 2026,
    termMonths: 48,
    difficulty: 3,
    init: {
      policyRate: 3.0,
      qt: 'maintain',
      svc: 6.2,
      shelter: 6.5,
      goods: 8.5,
      energy: 22,
      unemployment: 6.0,
      uStar: 4.4,
      outputGap: -1.6,
      gdpGrowth: 0.1,
      inflExpShort: 5.2,
      inflExpLong: 3.3,
      credibility: 0.45,
      rStar: 0.7,
      productivityTrend: 0.3,
      spx: 4100,
      dxy: 106,
      vix: 24,
      homePriceGrowth: 2,
      bankCapital: 11,
      bankStress: 30,
      bankDurationLoss: 1.5,
      wageGrowth: 5.8,
      mktExpectedRate12m: 3.6,
      avgLockedMortgage: 4.4,
      shocks: { supply: 0.85, global: -0.3 },
      ratePathStart: 1.5,
    },
  },
  {
    id: 'banking-crisis',
    name: 'BANKING CRISIS',
    tagline: 'Inflation cooling · Bank stress critical',
    briefing:
      'Two years of rapid hikes did their job — core inflation is down to 3.2% and falling. But the same hikes left banks sitting on massive unrealized bond losses, and deposit flight has begun at several regional lenders. Funding markets are nervous. You must choose: keep fighting the last of the inflation, or save the financial system — knowing that easing too much reignites the fire you just put out.',
    objective: 'Prevent a systemic banking collapse without unwinding the disinflation.',
    startYear: 2026,
    termMonths: 36,
    difficulty: 3,
    init: {
      policyRate: 5.5,
      qt: 'qt',
      svc: 3.8,
      shelter: 4.5,
      goods: 0.5,
      energy: 1,
      unemployment: 4.1,
      uStar: 4.2,
      outputGap: 0.4,
      gdpGrowth: 1.6,
      inflExpShort: 2.9,
      inflExpLong: 2.4,
      credibility: 0.78,
      rStar: 0.8,
      productivityTrend: 0.5,
      spx: 4400,
      dxy: 105,
      vix: 23,
      homePriceGrowth: -1,
      bankCapital: 9.2,
      bankStress: 66,
      bankDurationLoss: 4.8,
      wageGrowth: 4.3,
      mktExpectedRate12m: 4.6,
      avgLockedMortgage: 3.8,
      shocks: { financial: 0.5 },
      ratePathStart: 0.25,
    },
  },
  {
    id: 'recession',
    name: 'RECESSION',
    tagline: 'Unemployment rising fast · Demand collapsing',
    briefing:
      'The economy is rolling over. Unemployment has jumped from 3.9% to 5.4% in six months and is still climbing; credit is contracting and confidence has cratered. Inflation is below target and falling. The zero lower bound is close. You have cuts, QE and forward guidance — and the memory of every asset bubble that easy money ever blew.',
    objective: 'Arrest the downturn and restore full employment without inflating a new bubble.',
    startYear: 2026,
    termMonths: 48,
    difficulty: 2,
    init: {
      policyRate: 4.0,
      qt: 'maintain',
      svc: 2.2,
      shelter: 2.5,
      goods: -1.5,
      energy: -8,
      unemployment: 5.4,
      uStar: 4.2,
      outputGap: -2.8,
      gdpGrowth: -1.8,
      inflExpShort: 1.8,
      inflExpLong: 2.1,
      credibility: 0.8,
      rStar: 0.6,
      productivityTrend: 0.4,
      spx: 3700,
      dxy: 99,
      vix: 30,
      homePriceGrowth: -4,
      bankCapital: 10.2,
      bankStress: 45,
      bankDurationLoss: 2.2,
      wageGrowth: 3.0,
      mktExpectedRate12m: 2.6,
      avgLockedMortgage: 4.6,
      shocks: { demand: -0.9, financial: 0.3 },
      ratePathStart: 5.25,
    },
  },
  {
    id: 'unanchored',
    name: 'EXPECTATIONS UNANCHORED',
    tagline: 'Inflation 3.5% — but expectations 4.5% and rising',
    briefing:
      "Measured inflation is only moderately high at 3.5%. The problem is psychology: after years of misses, households and markets now EXPECT 4.5% inflation, and long-run expectations are drifting. Wage demands are being set off those expectations. If you hesitate, expectations become self-fulfilling and you inherit the 1970s. The cure is credibility — and credibility is bought with pain.",
    objective: 'Re-anchor inflation expectations near 2% before the wage-price spiral locks in.',
    startYear: 2026,
    termMonths: 48,
    difficulty: 3,
    init: {
      policyRate: 3.5,
      qt: 'maintain',
      svc: 4.0,
      shelter: 3.8,
      goods: 2.5,
      energy: 6,
      unemployment: 4.3,
      uStar: 4.3,
      outputGap: 0.5,
      gdpGrowth: 2.2,
      inflExpShort: 4.5,
      inflExpLong: 3.6,
      credibility: 0.3,
      rStar: 0.8,
      productivityTrend: 0.5,
      spx: 4800,
      dxy: 101,
      vix: 18,
      homePriceGrowth: 6,
      bankCapital: 11.8,
      bankStress: 20,
      bankDurationLoss: 0.8,
      wageGrowth: 5.2,
      mktExpectedRate12m: 4.0,
      avgLockedMortgage: 4.3,
      shocks: { demand: 0.2 },
      ratePathStart: 2.0,
    },
  },
  {
    id: 'productivity-boom',
    name: 'PRODUCTIVITY BOOM',
    tagline: 'AI boom · Growth 3.5% · Inflation falling anyway',
    briefing:
      'AI adoption is delivering a genuine productivity boom. GDP is growing 3.5% yet inflation is FALLING, because potential output — and r* — are rising. The hawks on your committee see hot growth and scream "tighten". If you listen to them, you will strangle the best supply-side news in a generation. If you ignore real overheating signs beneath the boom, you repeat the late 1990s.',
    objective: 'Let the boom run without letting a bubble or late-cycle overheat build. Figure out where r* has moved.',
    startYear: 2026,
    termMonths: 48,
    difficulty: 2,
    init: {
      policyRate: 3.75,
      qt: 'maintain',
      svc: 2.6,
      shelter: 3.2,
      goods: -0.5,
      energy: 1,
      unemployment: 3.9,
      uStar: 4.1,
      outputGap: 0.6,
      gdpGrowth: 3.5,
      inflExpShort: 2.3,
      inflExpLong: 2.2,
      credibility: 0.85,
      rStar: 1.6,
      productivityTrend: 1.5,
      spx: 5600,
      dxy: 104,
      vix: 14,
      homePriceGrowth: 7,
      bankCapital: 12,
      bankStress: 15,
      bankDurationLoss: 0.6,
      wageGrowth: 4.4,
      mktExpectedRate12m: 3.9,
      avgLockedMortgage: 4.0,
      shocks: { productivity: 0.55, demand: 0.25 },
      ratePathStart: 2.5,
    },
  },
]

const WARMUP = 26

export function buildInitialHistory(sc: Scenario, rng: RNG): EconState[] {
  const c = sc.init
  const hist: EconState[] = []
  const corePCE = 0.58 * c.svc + 0.17 * c.shelter + 0.25 * c.goods
  const coreCPI = 0.36 * c.svc + 0.43 * c.shelter + 0.21 * c.goods
  for (let i = 0; i < WARMUP; i++) {
    const f = i / (WARMUP - 1) // 0 → 1 across pre-history
    const rate = c.ratePathStart + (c.policyRate - c.ratePathStart) * f
    const n = () => rng.normal(0, 0.06)
    const spx = c.spx * (1 - 0.004 * (WARMUP - 1 - i))
    const rateGap = rate - c.inflExpShort - c.rStar
    const s: EconState = {
      month: i - WARMUP + 1,
      policyRate: rate,
      qt: c.qt,
      guidance: 'neutral',
      rStar: c.rStar + n() * 0.3,
      rStarEstimate: c.rStar + 0.2 + n(),
      uStar: c.uStar,
      productivityTrend: c.productivityTrend,
      potentialGrowth: 1.05 + c.productivityTrend,
      outputGap: c.outputGap * (0.55 + 0.45 * f),
      outputGapEstimate: c.outputGap * (0.55 + 0.45 * f) + rng.normal(0, 0.4),
      gdpGrowth: c.gdpGrowth + rng.normal(0, 0.3),
      consumptionGrowth: c.gdpGrowth + 0.3 + rng.normal(0, 0.3),
      investmentGrowth: c.gdpGrowth + rng.normal(0, 0.8),
      residentialGrowth: c.homePriceGrowth * 0.4 + rng.normal(0, 1),
      govGrowth: 1.6,
      netExportsContrib: 0,
      confidence: 100 + 5 * (c.uStar - c.unemployment) - 4 * Math.max(0, corePCE - 3),
      unemployment: c.unemployment + rng.normal(0, 0.05),
      payrolls: 75 - (c.outputGap < 0 ? 60 : -40) + rng.normal(0, 50),
      jobOpenings: 1.1 + 0.5 * c.outputGap * 0.5,
      wageGrowth: c.wageGrowth + rng.normal(0, 0.08),
      participation: 62.5,
      hiringRate: 3.8 + 0.3 * c.outputGap,
      layoffRate: 1.05 - 0.1 * c.outputGap,
      svcInflation: c.svc + rng.normal(0, 0.25),
      shelterInflation: c.shelter + rng.normal(0, 0.2),
      goodsInflation: c.goods + rng.normal(0, 0.4),
      energyInflation: c.energy + rng.normal(0, 2),
      corePCE: corePCE + rng.normal(0, 0.2),
      coreCPI: coreCPI + rng.normal(0, 0.2),
      headlinePCE: 0.86 * corePCE + 0.14 * c.energy + rng.normal(0, 0.25),
      headlineCPI: 0.86 * coreCPI + 0.14 * c.energy + rng.normal(0, 0.25),
      inflExpShort: c.inflExpShort,
      inflExpLong: c.inflExpLong,
      credibility: c.credibility,
      mktExpectedRate12m: c.mktExpectedRate12m,
      y3m: rate + 0.05,
      y2: (rate + c.mktExpectedRate12m) / 2 + 0.15,
      y10: Math.max(0.8, 0.35 * c.mktExpectedRate12m + 0.65 * (c.rStar + 0.2 + c.inflExpLong) + 0.55),
      y5: 0,
      y30: 0,
      termPremium10: 0.55,
      mortgageRate: 0,
      creditSpread: 1.3 + c.bankStress / 40,
      spx,
      spxDrawdown: 0,
      dxy: c.dxy + rng.normal(0, 0.5),
      vix: c.vix,
      gold: 2100,
      homePriceGrowth: c.homePriceGrowth + rng.normal(0, 0.8),
      homePriceIdx: 100 * (1 + (c.homePriceGrowth / 1200) * i),
      housingStarts: 1.4,
      avgLockedMortgage: c.avgLockedMortgage,
      bankCapital: c.bankCapital,
      bankDurationLoss: c.bankDurationLoss * f,
      creditGrowth: 4.5 + c.outputGap,
      defaults: 1 + Math.max(0, c.unemployment - c.uStar) * 0.5,
      bankStress: c.bankStress * (0.5 + 0.5 * f),
      inCreditCrunch: false,
      inBankingCrisis: false,
      politicalPressure: Math.max(0, (c.unemployment - 5.5) * 8) + Math.max(0, (corePCE - 4.5) * 6),
      fci: rateGap * 0.4,
      stance: 0.55 * rateGap + 0.45 * rateGap * 0.4,
      foreignRate: Math.max(0, rate * 0.55 + 0.5),
      spxPeak: Math.max(spx, c.spx),
      shocks: {
        supply: (c.shocks.supply ?? 0) * (0.4 + 0.6 * f),
        demand: (c.shocks.demand ?? 0) * (0.5 + 0.5 * f),
        financial: (c.shocks.financial ?? 0) * f,
        global: (c.shocks.global ?? 0) * (0.5 + 0.5 * f),
        productivity: (c.shocks.productivity ?? 0) * (0.6 + 0.4 * f),
        fiscal: (c.shocks.fiscal ?? 0),
      },
    }
    // fill derived yields
    s.y5 = (s.y2 + s.y10) / 2 + 0.05
    s.y30 = s.y10 + 0.35
    s.mortgageRate = s.y10 + 1.75
    hist.push(s)
  }
  return hist
}
