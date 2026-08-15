// Core data structures for the simulation engine. The engine is pure:
// EconState in → EconState out, no UI dependencies.

export type Guidance = 'hawkish' | 'neutral' | 'dovish'
export type QTStance = 'qe' | 'maintain' | 'qt'

export interface PolicyDecision {
  rateChange: number // in pp, e.g. 0.25
  qt: QTStance
  guidance: Guidance
  statementId: string // chosen statement wording
}

export interface PresserAnswer {
  id: string
  text: string
  // effects
  expectedPathShift: number // pp shift in market-expected path
  inflExpShift: number
  politicalShift: number
  credibilityShift: number
}

export interface ShockState {
  supply: number // >0 = inflationary supply shock (oil, shipping...)
  demand: number // >0 = demand boom
  financial: number // >0 = financial stress shock
  global: number // >0 = global boom, <0 = global recession
  productivity: number // >0 = productivity boom
  fiscal: number // fiscal impulse
}

export interface EconEvent {
  id: string
  month: number
  title: string
  body: string
  category: 'supply' | 'demand' | 'financial' | 'global' | 'productivity' | 'political' | 'banking'
  severity: 'info' | 'warning' | 'crisis'
}

// One month of TRUE economy state. Player never sees this directly —
// they see DataRelease vintages.
export interface EconState {
  month: number // months since game start

  // policy
  policyRate: number
  qt: QTStance
  guidance: Guidance

  // latent structure (hidden from player except noisy estimates)
  rStar: number // true real neutral rate
  rStarEstimate: number // staff estimate shown to player
  uStar: number // natural unemployment
  productivityTrend: number // trend productivity growth
  potentialGrowth: number
  outputGap: number
  outputGapEstimate: number

  // activity
  gdpGrowth: number // annualized m/m, smoothed (SAAR-ish)
  consumptionGrowth: number
  investmentGrowth: number
  residentialGrowth: number
  govGrowth: number
  netExportsContrib: number
  confidence: number // consumer confidence index ~100

  // labor
  unemployment: number
  payrolls: number // true monthly change, thousands
  jobOpenings: number // index, ~1.2 = openings/unemployed
  wageGrowth: number
  participation: number
  hiringRate: number
  layoffRate: number

  // inflation components (monthly annualized rates)
  svcInflation: number // core services ex shelter
  shelterInflation: number
  goodsInflation: number
  energyInflation: number
  corePCE: number // monthly annualized
  coreCPI: number
  headlinePCE: number
  headlineCPI: number

  // expectations & credibility
  inflExpShort: number // 1y household/market expectations
  inflExpLong: number // 5y+
  credibility: number // 0..1

  // markets
  mktExpectedRate12m: number // market-implied avg policy rate next 12m
  y3m: number
  y2: number
  y5: number
  y10: number
  y30: number
  termPremium10: number
  mortgageRate: number
  creditSpread: number
  spx: number
  spxDrawdown: number
  dxy: number
  vix: number
  gold: number

  // housing
  homePriceGrowth: number // annualized m/m
  homePriceIdx: number
  housingStarts: number // millions SAAR
  avgLockedMortgage: number // avg rate on outstanding mortgages (lock-in)

  // banking
  bankCapital: number // % buffer, ~12 healthy
  bankDurationLoss: number
  creditGrowth: number
  defaults: number // default rate %
  bankStress: number // 0..100
  inCreditCrunch: boolean
  inBankingCrisis: boolean

  // politics
  politicalPressure: number // 0..100

  // internal (stored so lag kernels & indices can look back through history)
  fci: number // financial conditions index, + = tight
  stance: number // blended policy stance (rate gap + FCI), + = restrictive
  foreignRate: number // rest-of-world policy rate (for DXY)
  spxPeak: number

  // shocks
  shocks: ShockState
}

// Data the player actually sees: published with lags + revisions.
export interface DataVintage {
  refMonth: number // month the data refers to
  value: number
  revision: number // 0 = initial print, 1 = first revision, 2 = final
}

export interface PublishedData {
  // latest published values (already lagged/noisy)
  cpiYoY: number
  coreCpiYoY: number
  pceYoY: number
  corePceYoY: number
  corePce3m: number
  corePce6m: number
  unemployment: number
  payrollsInitial: DataVintage[] // history of payroll prints w/ revisions
  gdpGrowth: number // latest quarterly SAAR, revised
  wageGrowth: number
  jobOpenings: number
  confidence: number
  retailSalesGrowth: number
  ism: number
}

export interface ForecastEntry {
  madeAtMonth: number
  horizonMonth: number
  inflation: number
  unemployment: number
  gdpGrowth: number
  fedFunds: number
}

export interface CommitteeMember {
  name: string
  bias: number // pp added to their preferred rate (+hawk / −dove)
  label: 'Hawk' | 'Dove' | 'Centrist'
  blurb: string
}

export interface MeetingRecord {
  month: number
  decision: PolicyDecision
  rateAfter: number
  marketSurprise: number // decision − expected, pp
  reaction: MarketReaction
}

export interface MarketReaction {
  tone: 'bullish' | 'bearish' | 'mixed'
  d2y: number
  d10y: number
  dspx: number
  ddxy: number
  why: string
}

export interface GameState {
  seed: number
  scenarioId: string
  month: number // current decision month index (0-based)
  startYear: number
  startMonthOfYear: number // 0 = Jan
  history: EconState[] // true states, index = month
  published: PublishedData
  events: EconEvent[]
  meetings: MeetingRecord[]
  forecasts: ForecastEntry[]
  presserLog: { month: number; question: string; answerId: string }[]
  gameOver: boolean
  gameOverReason: string | null
  termMonths: number
}
