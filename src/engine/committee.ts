// FOMC committee members (prompt §26): each votes off their own reading of
// the published data plus a personal bias. The chair decides — but dissent
// against a united committee has (mild) credibility consequences in flavor.
import { taylorRate } from './engine'
import type { CommitteeMember, EconState, PublishedData } from './types'

export const MEMBERS: CommitteeMember[] = [
  {
    name: 'Gov. Harding',
    label: 'Hawk',
    bias: 0.55,
    blurb: 'Inflation is a tax on the poor. Err on the side of tightness — credibility, once lost, costs a recession to rebuild.',
  },
  {
    name: 'Gov. Chen',
    label: 'Centrist',
    bias: 0.0,
    blurb: 'Follow the data, respect the lags. The rule is a starting point, not a religion.',
  },
  {
    name: 'Gov. Okafor',
    label: 'Centrist',
    bias: -0.1,
    blurb: 'Policy works with long lags — most of our past tightening hasn\'t hit yet. Look at what is in the pipeline, not the rearview mirror.',
  },
  {
    name: 'Gov. Alvarez',
    label: 'Dove',
    bias: -0.55,
    blurb: 'Maximum employment is half our mandate. Every 1pp of unemployment is millions of livelihoods — supply shocks fade on their own.',
  },
]

export interface Recommendation {
  member: CommitteeMember
  move: number // recommended rate change, pp
  rationale: string
}

export function committeeRecommendations(s: EconState, pub: PublishedData): Recommendation[] {
  return MEMBERS.map((m) => {
    let target = taylorRate(s, pub.corePceYoY) + m.bias
    // members react to stress per temperament
    if (s.bankStress > 55) target -= m.bias > 0 ? 0.25 : 0.9
    if (s.inBankingCrisis) target -= m.bias > 0 ? 0.75 : 1.75
    const raw = target - s.policyRate
    const move = Math.max(-0.5, Math.min(0.5, Math.round(raw / 0.25) * 0.25))
    return { member: m, move, rationale: buildRationale(m, s, pub, move) }
  })
}

function buildRationale(m: CommitteeMember, s: EconState, pub: PublishedData, move: number): string {
  const dir = move > 0 ? `hike ${Math.round(move * 100)}bp` : move < 0 ? `cut ${Math.round(-move * 100)}bp` : 'hold'
  if (s.inBankingCrisis)
    return m.bias > 0.3
      ? `"${dir} — use liquidity tools for the banks, keep rates for inflation. Don't confuse the two."`
      : `"${dir} — financial stability first. There is no price stability inside a credit collapse."`
  if (pub.corePceYoY > 3.5 && move > 0)
    return `"${dir} — core at ${pub.corePceYoY.toFixed(1)}% with 3m momentum at ${pub.corePce3m.toFixed(1)}%. ${m.bias > 0.3 ? 'We are still behind.' : 'The rule says more is needed.'}"`
  if (pub.corePceYoY > 3 && move <= 0)
    return `"${dir} — headline looks bad, but the pipeline effects of past hikes haven't landed. Tightening into stale data is how recessions get made."`
  if (pub.unemployment > s.uStar + 0.8 && move < 0)
    return `"${dir} — unemployment at ${pub.unemployment.toFixed(1)}% is well past the natural rate. Waiting for inflation confirmation means waiting too long."`
  if (move === 0) return `"Hold — the stance is roughly where the rule puts it. Let the lags do the work and watch the data."`
  return move > 0
    ? `"${dir} — demand is running above potential and expectations need defending."`
    : `"${dir} — the real economy is softer than the headlines suggest."`
}
