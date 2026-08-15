// Data release layer: the player NEVER sees the true state. They see data
// published with a 1-month lag, measurement noise, and later revisions
// (prompt §16–17). Payrolls get an initial print + 2 revisions; GDP is
// quarterly with revisions.
import { RNG } from './rng'
import { P } from './params'
import { annualized, yoyOf } from './engine'
import type { DataVintage, EconState, PublishedData } from './types'

export function publishData(hist: EconState[], rng: RNG, prevPayrolls: DataVintage[]): PublishedData {
  // data for month t-1 is what's on the chairman's desk in month t
  const t = hist.length - 2 >= 0 ? hist.length - 2 : 0
  const s = hist[t]
  const upto = hist.slice(0, t + 1)

  // ── payroll vintages: initial print noisy, revised toward truth ──────────
  const payrolls: DataVintage[] = prevPayrolls.map((v) => {
    const truth = hist[v.refMonth]?.payrolls ?? v.value
    if (v.revision === 0) return { ...v, value: truth + rng.normal(0, P.payroll_report_noise_sd * 0.45), revision: 1 }
    if (v.revision === 1) return { ...v, value: truth, revision: 2 }
    return v
  })
  payrolls.push({
    refMonth: s.month,
    value: s.payrolls + rng.normal(0, P.payroll_report_noise_sd),
    revision: 0,
  })
  while (payrolls.length > 18) payrolls.shift()

  // ── GDP: quarterly SAAR, published with a quarter's delay + noise ────────
  const qEnd = Math.floor((t + 1) / 3) * 3 - 1
  const qStates = hist.slice(Math.max(0, qEnd - 2), qEnd + 1)
  const gdpTrue = avgOf(qStates.map((h) => h.gdpGrowth))
  const gdpGrowth = gdpTrue + rng.normal(0, 0.25)

  const unemployment = round1(s.unemployment + rng.normal(0, 0.04))

  return {
    cpiYoY: yoyOf(upto.slice(0, -1), (h) => h.headlineCPI, s.headlineCPI),
    coreCpiYoY: yoyOf(upto.slice(0, -1), (h) => h.coreCPI, s.coreCPI),
    pceYoY: yoyOf(upto.slice(0, -1), (h) => h.headlinePCE, s.headlinePCE),
    corePceYoY: yoyOf(upto.slice(0, -1), (h) => h.corePCE, s.corePCE),
    corePce3m: annualized(upto, (h) => h.corePCE, 3),
    corePce6m: annualized(upto, (h) => h.corePCE, 6),
    unemployment,
    payrollsInitial: payrolls,
    gdpGrowth,
    wageGrowth: s.wageGrowth + rng.normal(0, 0.05),
    jobOpenings: s.jobOpenings,
    confidence: s.confidence,
    retailSalesGrowth: s.consumptionGrowth + rng.normal(0, 0.5),
    ism: clamp(50 + 2.1 * s.outputGap + 1.4 * (s.gdpGrowth - 2) + rng.normal(0, 1.2), 30, 68),
  }
}

function avgOf(a: number[]): number {
  return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
}
function round1(x: number): number {
  return Math.round(x * 10) / 10
}
function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x))
}
