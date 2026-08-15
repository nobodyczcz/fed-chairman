// Monte Carlo validation harness (prompt §37): runs thousands of simulated
// 120-month histories under different policy bots and checks the model does
// NOT exhibit degenerate behavior such as:
//  - hikes always immediately lowering inflation
//  - cuts always making stocks rise
//  - unemployment perfectly tracking GDP
//  - dollar perfectly tracking rates
//  - every cycle looking identical
import { RNG } from '../src/engine/rng'
import { stepMonth, taylorRate, yoyOf } from '../src/engine/engine'
import { buildInitialHistory, SCENARIOS } from '../src/engine/scenarios'
import type { EconState, PolicyDecision } from '../src/engine/types'

type Bot = (s: EconState, hist: EconState[]) => PolicyDecision

const taylorBot: Bot = (s, hist) => {
  const yoy = yoyOf(hist.slice(0, -1), (h) => h.corePCE, s.corePCE)
  let target = taylorRate(s, yoy)
  if (s.inBankingCrisis) target = Math.min(target, s.policyRate - 0.5)
  const raw = target - s.policyRate
  const move = Math.max(-0.5, Math.min(0.5, Math.round(raw / 0.25) * 0.25))
  return { rateChange: move, qt: 'maintain', guidance: move > 0 ? 'hawkish' : move < 0 ? 'dovish' : 'neutral', statementId: 'assess' }
}

const frozenBot: Bot = () => ({ rateChange: 0, qt: 'maintain', guidance: 'neutral', statementId: 'assess' })

function runSim(scenarioId: string, seed: number, bot: Bot, months = 120) {
  const sc = SCENARIOS.find((s) => s.id === scenarioId)!
  const rng = new RNG(seed)
  let hist = buildInitialHistory(sc, rng)
  const decisions: number[] = []
  for (let m = 0; m < months; m++) {
    const s = hist[hist.length - 1]
    const d = bot(s, hist)
    decisions.push(d.rateChange)
    const { next } = stepMonth(hist, d, new RNG((seed ^ (m * 2654435761)) >>> 0))
    hist = [...hist, next]
  }
  return { hist, decisions }
}

function pctl(a: number[], p: number) {
  const s = [...a].sort((x, y) => x - y)
  return s[Math.min(s.length - 1, Math.floor(p * s.length))]
}
function corr(a: number[], b: number[]) {
  const n = Math.min(a.length, b.length)
  const ma = a.reduce((x, y) => x + y, 0) / n
  const mb = b.reduce((x, y) => x + y, 0) / n
  let num = 0,
    da = 0,
    db = 0
  for (let i = 0; i < n; i++) {
    num += (a[i] - ma) * (b[i] - mb)
    da += (a[i] - ma) ** 2
    db += (b[i] - mb) ** 2
  }
  return num / Math.sqrt(da * db)
}

const N = Number(process.env.N ?? 400) // ×6 scenarios ×2 bots ≈ 4800 sims; N=850 → >10k
let failures = 0
const check = (name: string, ok: boolean, detail: string) => {
  if (!ok) failures++
  console.log(`${ok ? '  ✓' : '  ✗ FAIL'} ${name} — ${detail}`)
}

const endInfl: number[] = []
const peakU: number[] = []
const uGdpCorrs: number[] = []
const rateDxyCorrs: number[] = []
let cutMonthsSpxUp = 0
let cutMonths = 0
let hikeThenInflUp12 = 0
let hikes = 0
let crises = 0
let recessions = 0
const cycleLens: number[] = []

for (const sc of SCENARIOS) {
  for (let i = 0; i < N; i++) {
    for (const [bi, bot] of [taylorBot, frozenBot].entries()) {
      const seed = (sc.id.length * 7919 + i * 104729 + bi * 31) >>> 0
      const { hist } = runSim(sc.id, seed, bot)
      const played = hist.filter((s) => s.month >= 0)
      const yoyEnd = yoyOf(hist.slice(0, -1), (h) => h.corePCE, played[played.length - 1].corePCE)
      // distribution checks apply to the reactive (Taylor) bot only — a rate
      // frozen for 10 years SHOULD be able to produce depressions/spirals
      if (bi === 0) {
        endInfl.push(yoyEnd)
        peakU.push(Math.max(...played.map((s) => s.unemployment)))
      }
      const du = played.map((s, j) => (j > 0 ? s.unemployment - played[j - 1].unemployment : 0))
      uGdpCorrs.push(corr(du.slice(1), played.slice(1).map((s) => s.gdpGrowth)))
      if (bi === 0) {
        // frozen-rate bot has zero rate variance → corr undefined; skip it
        const c = corr(played.map((s) => s.policyRate), played.map((s) => s.dxy))
        if (Number.isFinite(c)) rateDxyCorrs.push(c)
      }
      if (played.some((s) => s.inBankingCrisis)) crises++
      if (played.some((s) => s.gdpGrowth < -0.3)) recessions++
      for (let m = 1; m < played.length; m++) {
        const dRate = played[m].policyRate - played[m - 1].policyRate
        const dSpx = played[m].spx - played[m - 1].spx
        if (dRate < 0) {
          cutMonths++
          if (dSpx > 0) cutMonthsSpxUp++
        }
        if (dRate > 0 && m + 12 < played.length) {
          hikes++
          const yoyNow = yoyOf(hist.slice(0, hist.length - played.length + m), (h) => h.corePCE, played[m].corePCE)
          const yoyLater = yoyOf(hist.slice(0, hist.length - played.length + m + 12), (h) => h.corePCE, played[m + 12].corePCE)
          if (yoyLater > yoyNow) hikeThenInflUp12++
        }
      }
      // crude cycle length: months between unemployment local peaks
      let last = -1
      for (let m = 6; m < played.length - 6; m++) {
        const isPeak = played[m].unemployment >= Math.max(...played.slice(m - 6, m + 7).map((s) => s.unemployment))
        if (isPeak && (last < 0 || m - last > 12)) {
          if (last >= 0) cycleLens.push(m - last)
          last = m
        }
      }
    }
  }
}

const total = SCENARIOS.length * N * 2
console.log(`\nRan ${total} simulations × 120 months (${(total * 120).toLocaleString()} sim-months)\n`)
console.log('── Distribution sanity ──')
check('inflation bounded', pctl(endInfl, 0.99) < 12 && pctl(endInfl, 0.01) > -3, `end core PCE p1/p50/p99 = ${pctl(endInfl, 0.01).toFixed(1)} / ${pctl(endInfl, 0.5).toFixed(1)} / ${pctl(endInfl, 0.99).toFixed(1)}%`)
check('unemployment bounded', pctl(peakU, 0.99) < 13, `peak U p50/p99 = ${pctl(peakU, 0.5).toFixed(1)} / ${pctl(peakU, 0.99).toFixed(1)}%`)
console.log('\n── Non-degeneracy (prompt §37) ──')
const cutUp = cutMonthsSpxUp / Math.max(1, cutMonths)
check('cuts do NOT always lift stocks', cutUp > 0.4 && cutUp < 0.92, `${(cutUp * 100).toFixed(0)}% of cut-months saw SPX rise`)
const hikeUp = hikeThenInflUp12 / Math.max(1, hikes)
check('hikes do NOT always lower inflation (12m later)', hikeUp > 0.08 && hikeUp < 0.6, `${(hikeUp * 100).toFixed(0)}% of hikes were followed by HIGHER yoy inflation 12m on`)
const ugCorr = uGdpCorrs.reduce((a, b) => a + b, 0) / uGdpCorrs.length
check('unemployment not mechanically tied to GDP', ugCorr > -0.85 && ugCorr < -0.05, `mean corr(Δu, gdp growth) = ${ugCorr.toFixed(2)}`)
const rdCorr = rateDxyCorrs.reduce((a, b) => a + b, 0) / rateDxyCorrs.length
const rdSpread = pctl(rateDxyCorrs, 0.9) - pctl(rateDxyCorrs, 0.1)
check('dollar not perfectly tied to rates', Math.abs(rdCorr) < 0.75 && rdSpread > 0.4, `mean corr(rate, DXY) = ${rdCorr.toFixed(2)}, p10–p90 spread = ${rdSpread.toFixed(2)}`)
check('cycles vary in length', cycleLens.length > 20 && pctl(cycleLens, 0.8) - pctl(cycleLens, 0.2) > 8, `cycle length p20/p80 = ${pctl(cycleLens, 0.2)} / ${pctl(cycleLens, 0.8)} months (n=${cycleLens.length})`)
console.log('\n── Event frequencies ──')
console.log(`  banking crises in ${((crises / total) * 100).toFixed(0)}% of runs; recessions in ${((recessions / total) * 100).toFixed(0)}% of runs`)
check('crises possible but not constant', crises / total > 0.02 && crises / total < 0.7, '')
check('recessions possible but not constant', recessions / total > 0.1 && recessions / total < 0.95, '')

console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`)
process.exit(failures === 0 ? 0 : 1)
