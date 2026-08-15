import { yoyOf } from '../engine/engine'
import type { EconState, GameState } from '../engine/types'

export const pct = (x: number, d = 1) => `${x.toFixed(d)}%`
export const signed = (x: number, d = 1) => `${x >= 0 ? '+' : ''}${x.toFixed(d)}`
export const bp = (x: number) => `${x > 0 ? '+' : ''}${Math.round(x * 100)}bp`

export function monthName(game: GameState, m: number): string {
  const d = new Date(game.startYear, game.startMonthOfYear + m)
  return d.toLocaleString('en-US', { month: 'short', year: '2-digit' }).replace(' ', "'")
}

export interface ChartRow {
  m: number
  label: string
  corePceYoY?: number
  cpiYoY?: number
  headlinePceYoY?: number
  core3m?: number
  core6m?: number
  unemployment?: number
  uStar?: number
  gdp?: number
  ffr?: number
  taylor?: number
  mktExp?: number
  y2?: number
  y10?: number
  spx?: number
  dxy?: number
  wage?: number
  spread?: number
  vix?: number
  hp?: number
  stress?: number
  decision?: number // rate change at this month, for overlay markers
  expShort?: number
  expLong?: number
}

// Chart series come from history EXCLUDING the current month (macro data the
// player sees is published with a lag); market series include the latest tick.
export function buildSeries(game: GameState, windowMonths: number): ChartRow[] {
  const H = game.history
  const rows: ChartRow[] = []
  const start = Math.max(1, H.length - windowMonths)
  for (let i = start; i < H.length; i++) {
    const s = H[i]
    const upto = H.slice(0, i)
    const isLatest = i === H.length - 1
    const meeting = game.meetings.find((mm) => mm.month === s.month - 0)
    const row: ChartRow = {
      m: s.month,
      label: monthName(game, s.month),
      ffr: s.policyRate,
      mktExp: s.mktExpectedRate12m,
      y2: s.y2,
      y10: s.y10,
      spx: Math.round(s.spx),
      dxy: +s.dxy.toFixed(1),
      spread: +s.creditSpread.toFixed(2),
      vix: +s.vix.toFixed(1),
      stress: +s.bankStress.toFixed(0),
      decision: meeting && meeting.decision.rateChange !== 0 ? meeting.decision.rateChange : undefined,
    }
    if (!isLatest) {
      row.corePceYoY = +yoyOf(upto, (h) => h.corePCE, s.corePCE).toFixed(2)
      row.cpiYoY = +yoyOf(upto, (h) => h.headlineCPI, s.headlineCPI).toFixed(2)
      row.headlinePceYoY = +yoyOf(upto, (h) => h.headlinePCE, s.headlinePCE).toFixed(2)
      row.core3m = +avg(H.slice(Math.max(0, i - 2), i + 1).map((h) => h.corePCE)).toFixed(2)
      row.core6m = +avg(H.slice(Math.max(0, i - 5), i + 1).map((h) => h.corePCE)).toFixed(2)
      row.unemployment = +s.unemployment.toFixed(1)
      row.uStar = +s.uStar.toFixed(1)
      row.gdp = +s.gdpGrowth.toFixed(1)
      row.wage = +s.wageGrowth.toFixed(1)
      row.hp = +s.homePriceGrowth.toFixed(1)
      row.expShort = +s.inflExpShort.toFixed(2)
      row.expLong = +s.inflExpLong.toFixed(2)
    }
    rows.push(row)
  }
  return rows
}

export function coreYoYNow(game: GameState): number {
  return game.published.corePceYoY
}

export function latest(game: GameState): EconState {
  return game.history[game.history.length - 1]
}

function avg(a: number[]) {
  return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
}
