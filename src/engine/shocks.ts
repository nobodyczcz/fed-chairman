// Random real-world shock events. Events do NOT directly set inflation or
// GDP — they perturb the shock state variables, which then propagate through
// the economic model (per prompt §20).
import { P } from './params'
import { RNG } from './rng'
import type { EconEvent, EconState, ShockState } from './types'

interface EventDef {
  id: string
  category: EconEvent['category']
  severity: EconEvent['severity']
  title: string
  body: string
  baseProb: number // per-month
  condition?: (s: EconState) => boolean
  apply: (sh: ShockState, rng: RNG) => void
}

export const EVENT_DEFS: EventDef[] = [
  // ── Supply shocks ──────────────────────────────────────────────────────────
  {
    id: 'oil-shock',
    category: 'supply',
    severity: 'warning',
    title: 'Oil Supply Disruption',
    body: 'OPEC+ production cuts and a Middle East supply outage push crude sharply higher. Energy costs will feed into headline inflation quickly, and into goods and transport costs with a lag. Hiking cannot pump oil.',
    baseProb: 0.012,
    apply: (sh, rng) => (sh.supply += rng.uniform(0.35, 0.8)),
  },
  {
    id: 'shipping',
    category: 'supply',
    severity: 'warning',
    title: 'Global Shipping Disruption',
    body: 'Container rates triple as a major trade route is disrupted. Imported goods prices face months of upward pressure.',
    baseProb: 0.008,
    apply: (sh, rng) => (sh.supply += rng.uniform(0.25, 0.55)),
  },
  {
    id: 'food-shock',
    category: 'supply',
    severity: 'info',
    title: 'Food Price Spike',
    body: 'Drought and export restrictions push agricultural prices higher. Headline inflation will run above core for a while.',
    baseProb: 0.01,
    apply: (sh, rng) => (sh.supply += rng.uniform(0.15, 0.4)),
  },
  {
    id: 'supply-heal',
    category: 'supply',
    severity: 'info',
    title: 'Supply Chains Normalize',
    body: 'Delivery times and freight costs fall to pre-disruption levels. Goods disinflation is arriving on its own — this is not your rate hikes at work.',
    baseProb: 0.012,
    condition: (s) => s.shocks.supply > 0.25,
    apply: (sh, rng) => (sh.supply -= rng.uniform(0.3, 0.6)),
  },
  // ── Demand shocks ──────────────────────────────────────────────────────────
  {
    id: 'fiscal-stimulus',
    category: 'demand',
    severity: 'warning',
    title: 'Congress Passes Fiscal Package',
    body: 'A large spending bill clears Congress. Fiscal impulse will add to aggregate demand over the next year — outside your control.',
    baseProb: 0.008,
    apply: (sh, rng) => (sh.fiscal += rng.uniform(0.3, 0.7)),
  },
  {
    id: 'consumer-boom',
    category: 'demand',
    severity: 'info',
    title: 'Consumer Spending Surge',
    body: 'Households are drawing down savings and spending on services at a rapid clip. Demand is running hotter than income fundamentals imply.',
    baseProb: 0.01,
    apply: (sh, rng) => (sh.demand += rng.uniform(0.25, 0.55)),
  },
  {
    id: 'consumer-pullback',
    category: 'demand',
    severity: 'warning',
    title: 'Consumer Confidence Slumps',
    body: 'Sentiment drops sharply; big-ticket purchases are being deferred. Demand is softening faster than the payroll data yet shows.',
    baseProb: 0.01,
    apply: (sh, rng) => (sh.demand -= rng.uniform(0.25, 0.55)),
  },
  // ── Financial shocks ───────────────────────────────────────────────────────
  {
    id: 'bond-selloff',
    category: 'financial',
    severity: 'warning',
    title: 'Bond Market Selloff',
    body: 'Term premia jump as auction demand weakens. Long rates are tightening financial conditions without you lifting a finger.',
    baseProb: 0.008,
    apply: (sh, rng) => (sh.financial += rng.uniform(0.2, 0.45)),
  },
  {
    id: 'hedge-fund',
    category: 'financial',
    severity: 'warning',
    title: 'Leveraged Fund Blowup',
    body: 'A large levered fund is unwinding positions. Spreads widen and liquidity thins across markets.',
    baseProb: 0.006,
    condition: (s) => s.policyRate > 3.5 || s.vix > 22,
    apply: (sh, rng) => (sh.financial += rng.uniform(0.3, 0.6)),
  },
  // ── Global shocks ──────────────────────────────────────────────────────────
  {
    id: 'europe-recession',
    category: 'global',
    severity: 'warning',
    title: 'European Recession',
    body: 'The euro area contracts. Weaker external demand and a stronger dollar drag on US exports and manufacturing.',
    baseProb: 0.007,
    apply: (sh, rng) => (sh.global -= rng.uniform(0.3, 0.6)),
  },
  {
    id: 'china-slowdown',
    category: 'global',
    severity: 'warning',
    title: 'China Slowdown',
    body: 'A property-sector deleveraging drags Chinese growth. Commodity prices soften; global goods demand weakens.',
    baseProb: 0.007,
    apply: (sh, rng) => {
      sh.global -= rng.uniform(0.25, 0.5)
      sh.supply -= rng.uniform(0.05, 0.2)
    },
  },
  {
    id: 'geopolitical',
    category: 'global',
    severity: 'crisis',
    title: 'Geopolitical Shock',
    body: 'A geopolitical conflict jolts commodity markets and risk appetite simultaneously — an inflationary supply shock and a risk-off demand shock at once. There is no rate that fixes both.',
    baseProb: 0.005,
    apply: (sh, rng) => {
      sh.supply += rng.uniform(0.3, 0.7)
      sh.global -= rng.uniform(0.2, 0.5)
      sh.financial += rng.uniform(0.1, 0.3)
    },
  },
  {
    id: 'em-crisis',
    category: 'global',
    severity: 'warning',
    title: 'Emerging Market Crisis',
    body: 'A strong dollar and high US rates trigger EM capital flight and defaults. Your policy is exporting tightening to the world — and some of it is washing back.',
    baseProb: 0.006,
    condition: (s) => s.dxy > 108,
    apply: (sh, rng) => {
      sh.global -= rng.uniform(0.3, 0.55)
      sh.financial += rng.uniform(0.15, 0.35)
    },
  },
  // ── Productivity ───────────────────────────────────────────────────────────
  {
    id: 'ai-boom',
    category: 'productivity',
    severity: 'info',
    title: 'AI Productivity Boom',
    body: 'Firms report measurable productivity gains from AI adoption. Potential GDP is rising: growth can run faster without inflation, and r* is drifting up. Disinflation from this source needs no rate hikes.',
    baseProb: 0.005,
    apply: (sh, rng) => (sh.productivity += rng.uniform(0.2, 0.45)),
  },
  {
    id: 'prod-slump',
    category: 'productivity',
    severity: 'info',
    title: 'Productivity Disappoints',
    body: 'Measured productivity growth stalls. The same wage growth now generates more unit-labor-cost inflation.',
    baseProb: 0.005,
    apply: (sh, rng) => (sh.productivity -= rng.uniform(0.15, 0.35)),
  },
]

export function decayShocks(sh: ShockState): ShockState {
  return {
    supply: sh.supply * P.ar_supply,
    demand: sh.demand * P.ar_demand,
    financial: sh.financial * P.ar_financial,
    global: sh.global * P.ar_global,
    productivity: sh.productivity * P.ar_productivity,
    fiscal: sh.fiscal * 0.95,
  }
}

export function drawEvents(s: EconState, rng: RNG, month: number): { events: EconEvent[]; shocks: ShockState } {
  const shocks = { ...s.shocks }
  const events: EconEvent[] = []
  for (const def of EVENT_DEFS) {
    if (def.condition && !def.condition(s)) continue
    if (rng.chance(def.baseProb)) {
      def.apply(shocks, rng)
      events.push({
        id: `${def.id}-${month}`,
        month,
        title: def.title,
        body: def.body,
        category: def.category,
        severity: def.severity,
      })
      break // at most one headline event per month keeps pacing readable
    }
  }
  return { events, shocks }
}
