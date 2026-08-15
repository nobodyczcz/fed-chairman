// FOMC statement language (prompt §18) and post-meeting press conference
// (prompt §27). Words move markets: each option shifts the expected policy
// path, inflation expectations, and political pressure.
import type { EconState, PolicyDecision, PresserAnswer, PublishedData, Guidance } from './types'

export interface StatementOption {
  id: string
  guidance: Guidance
  text: string
}

export const STATEMENTS: StatementOption[] = [
  { id: 'firming', guidance: 'hawkish', text: '“Further policy firming may be appropriate to return inflation to 2 percent over time.”' },
  { id: 'attentive', guidance: 'hawkish', text: '“The Committee remains highly attentive to inflation risks.”' },
  { id: 'assess', guidance: 'neutral', text: '“The Committee will carefully assess incoming data and the evolving outlook.”' },
  { id: 'adjust', guidance: 'dovish', text: '“The Committee is prepared to adjust the stance of policy as appropriate if risks emerge.”' },
]

export interface PresserQuestion {
  question: string
  answers: PresserAnswer[]
}

// Generates one context-aware question with four answers.
export function generatePresser(s: EconState, pub: PublishedData, decision: PolicyDecision): PresserQuestion {
  const hiked = decision.rateChange > 0
  const cut = decision.rateChange < 0

  if (s.inBankingCrisis) {
    return {
      question: `“Chair, banks are failing while inflation remains above target. Are you abandoning the inflation fight to bail out Wall Street?”`,
      answers: [
        a('separate', 'Emphasize separation: liquidity tools handle bank stress, rates handle inflation.', 0.1, -0.02, -2, 0.03),
        a('stability-first', 'Financial stability is the precondition for both mandates. We act decisively, then reassess.', -0.2, 0.04, -6, -0.02),
        a('no-bailout', 'Reject the premise — shareholders are being wiped out; this is not 2008.', 0.02, 0, -4, 0.01),
        a('dovish-pivot', 'Signal that the tightening cycle is over given the credit shock.', -0.35, 0.08, -8, -0.05),
      ],
    }
  }
  if (!hiked && pub.corePceYoY > 3) {
    return {
      question: `“Chair, core inflation is still ${pub.corePceYoY.toFixed(1)}%, clearly above your 2 percent target. Why are you ${cut ? 'cutting' : 'pausing'} now? Isn't this a repeat of the 1970s stop-go mistake?”`,
      answers: [
        a('risk-inflation', 'Stress the Committee stands ready to resume hikes — inflation remains the primary risk.', 0.18, -0.05, 2, 0.03),
        a('lags', 'Explain the lags: most of the past tightening has not yet hit the economy. Policy is already restrictive.', -0.05, 0.01, 0, 0.02),
        a('data-dependent', 'Pure data dependence — every meeting is live, no pre-set path.', 0.0, 0.01, 0, 0),
        a('hint-cuts', 'Hint that if disinflation continues, cuts could come soon.', -0.3, 0.09, -4, -0.06),
      ],
    }
  }
  if (hiked && pub.unemployment > s.uStar + 0.6) {
    return {
      question: `“Unemployment has risen to ${pub.unemployment.toFixed(1)}% and you raised rates again today. How many jobs is the last half-point of inflation worth?”`,
      answers: [
        a('painful-necessary', 'Without price stability the labor market fails everyone eventually. Some pain now prevents worse later.', 0.12, -0.06, 4, 0.05),
        a('soft-labor', 'Acknowledge labor softening; emphasize the Committee is watching employment closely.', -0.12, 0.02, -3, -0.01),
        a('data-dependent2', 'Decline to speculate — the Committee reacts to the totality of the data.', 0.0, 0, 1, 0),
        a('near-peak', 'Suggest the policy rate is at or near its peak for this cycle.', -0.28, 0.05, -5, -0.03),
      ],
    }
  }
  if (cut) {
    return {
      question: `“Markets are ripping higher on your cut. Aren't you just re-inflating an asset bubble and easing financial conditions prematurely?”`,
      answers: [
        a('not-markets', 'The Fed targets the economy, not the S&P 500. Conditions eased because the outlook improved.', 0.05, 0, 0, 0.01),
        a('insurance', 'Frame it as insurance: risk management against downside, not the start of an easing campaign.', 0.1, -0.02, 0, 0.02),
        a('more-coming', 'Signal further accommodation if the economy needs it.', -0.3, 0.07, -3, -0.04),
        a('watching-fs', 'Acknowledge froth risk; note macroprudential tools are being watched.', 0.08, -0.01, 1, 0.02),
      ],
    }
  }
  return {
    question: `“Chair, your own projections imply a ${s.mktExpectedRate12m > s.policyRate ? 'higher' : 'lower'} path than markets are pricing. Who is wrong — you or the market?”`,
    answers: [
      a('market-wrong', 'Push back on market pricing — the Committee\'s resolve is being underestimated.', 0.2, -0.04, 1, 0.03),
      a('two-way', 'Note forecasts are uncertain in both directions; avoid validating either path.', 0.0, 0, 0, 0.01),
      a('humble', 'Concede genuine uncertainty about r* and the lags — policy will follow the evidence.', -0.08, 0.02, -1, 0.01),
      a('validate-market', 'Implicitly validate market pricing as broadly reasonable.', -0.18, 0.04, -2, -0.03),
    ],
  }
}

function a(id: string, text: string, path: number, infl: number, pol: number, cred: number): PresserAnswer {
  return { id, text, expectedPathShift: path, inflExpShift: infl, politicalShift: pol, credibilityShift: cred }
}
