import { useState } from 'react'
import type { GameState } from '../engine/types'
import { currentState, monthLabel } from '../engine/game'
import { Overlay } from './MeetingModal'

// "Chairman's office" deep-dive (prompt §24): detailed intelligence by area.
export default function IntelPanel({ game, onClose }: { game: GameState; onClose: () => void }) {
  const [tab, setTab] = useState<'inflation' | 'labor' | 'growth' | 'financial'>('inflation')
  const s = currentState(game)
  const pub = game.published

  return (
    <Overlay>
      <div className="panel modal-in max-h-[85vh] w-[680px] overflow-y-auto p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[10px] tracking-[0.25em] text-term-amber">ECONOMIC INTELLIGENCE · {monthLabel(game, game.month - 1)} DATA</span>
          <div className="flex gap-1">
            {(['inflation', 'labor', 'growth', 'financial'] as const).map((t) => (
              <button key={t} className={`btn text-[10px] uppercase ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {tab === 'inflation' && (
          <Grid>
            <C label="Core PCE YoY" v={pub.corePceYoY} u="%" hot={[2.5, 1.5]} />
            <C label="Core PCE 3M ann." v={pub.corePce3m} u="%" hot={[2.5, 1.5]} note="momentum — leads YoY" />
            <C label="Core PCE 6M ann." v={pub.corePce6m} u="%" hot={[2.5, 1.5]} />
            <C label="CPI YoY" v={pub.cpiYoY} u="%" hot={[3, 1.8]} />
            <C label="Core CPI YoY" v={pub.coreCpiYoY} u="%" hot={[3, 1.8]} note="runs above PCE (shelter weight)" />
            <C label="Headline PCE YoY" v={pub.pceYoY} u="%" hot={[2.5, 1.5]} />
            <C label="Services ex shelter" v={s.svcInflation} u="%" hot={[3.2, 2]} note="wage-driven; stickiest" />
            <C label="Shelter" v={s.shelterInflation} u="%" hot={[4, 2]} note="follows home prices w/ ~14m lag" />
            <C label="Core goods" v={s.goodsInflation} u="%" hot={[1.5, -0.5]} note="supply chains + dollar" />
            <C label="Energy" v={s.energyInflation} u="%" hot={[8, -8]} />
            <C label="Wage growth" v={pub.wageGrowth} u="%" hot={[4.2, 3]} note="sustainable ≈ 3–3.5%" />
            <C label="Infl. expectations 1Y / 5Y" v={s.inflExpShort} u="%" hot={[2.8, 1.6]} note={`5Y: ${s.inflExpLong.toFixed(1)}% ${s.inflExpLong > 3 ? '— DE-ANCHORING' : '(anchored)'}`} />
          </Grid>
        )}

        {tab === 'labor' && (
          <Grid>
            <C label="Unemployment" v={pub.unemployment} u="%" />
            <C label="Payrolls (latest print)" v={pub.payrollsInitial[pub.payrollsInitial.length - 1]?.value ?? 0} u="K" note="initial prints get revised" />
            <C label="Job openings ratio" v={pub.jobOpenings} u="" note=">1.2 = tight labor market" />
            <C label="Hiring rate" v={s.hiringRate} u="%" />
            <C label="Layoff rate" v={s.layoffRate} u="%" note="rises fast in downturns" />
            <C label="Participation" v={s.participation} u="%" />
            <C label="Wage growth" v={pub.wageGrowth} u="%" />
            <C label="Confidence" v={pub.confidence} u="" note="households feel inflation AND jobs" />
          </Grid>
        )}

        {tab === 'growth' && (
          <Grid>
            <C label="GDP (Q SAAR, published)" v={pub.gdpGrowth} u="%" />
            <C label="Consumption growth" v={s.consumptionGrowth} u="%" note="~68% of GDP" />
            <C label="Business investment" v={s.investmentGrowth} u="%" note="rate + credit sensitive" />
            <C label="Residential investment" v={s.residentialGrowth} u="%" note="fastest policy channel" />
            <C label="Government" v={s.govGrowth} u="%" />
            <C label="Net exports contrib." v={s.netExportsContrib} u="pp" note="dollar + global demand" />
            <C label="Retail sales" v={pub.retailSalesGrowth} u="%" />
            <C label="ISM" v={pub.ism} u="" note=">50 = expansion" />
          </Grid>
        )}

        {tab === 'financial' && (
          <Grid>
            <C label="2Y / 10Y Treasury" v={s.y2} u="%" note={`10Y: ${s.y10.toFixed(2)}% · 2s10s ${((s.y10 - s.y2) * 100).toFixed(0)}bp`} />
            <C label="Term premium (10Y)" v={s.termPremium10} u="%" note="QT pushes it up" />
            <C label="Mortgage 30Y" v={s.mortgageRate} u="%" />
            <C label="Credit spread" v={s.creditSpread} u="%" note="corporate financing stress" />
            <C label="Bank capital buffer" v={s.bankCapital} u="%" note={`duration losses: ${s.bankDurationLoss.toFixed(1)}`} />
            <C label="Bank stress index" v={s.bankStress} u="/100" note={s.bankStress > 60 ? 'DANGER — crisis possible' : s.bankStress > 40 ? 'elevated' : 'contained'} />
            <C label="Credit growth" v={s.creditGrowth} u="%" />
            <C label="VIX" v={s.vix} u="" />
            <C label="DXY" v={s.dxy} u="" note="strong $ = imported disinflation, EM stress" />
            <C label="Financial conditions" v={s.fci} u="" note="+ = tight; the market can ease/tighten FOR you" />
          </Grid>
        )}

        <button className="btn active mt-4 w-full py-2 font-bold tracking-widest" onClick={onClose}>
          CLOSE
        </button>
      </div>
    </Overlay>
  )
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-3 gap-2">{children}</div>
}

function C({ label, v, u, hot, note }: { label: string; v: number; u: string; hot?: [number, number]; note?: string }) {
  let color = 'text-term-text'
  if (hot) color = v > hot[0] ? 'text-term-red' : v < hot[1] ? 'text-term-blue' : 'text-term-green'
  return (
    <div className="rounded border border-term-border bg-term-panel2 p-2">
      <div className="stat-label text-[8.5px]">{label}</div>
      <div className={`text-sm font-bold ${color}`}>
        {v.toFixed(u === 'K' ? 0 : u === '' && Math.abs(v) > 20 ? 0 : 1)}
        {u}
      </div>
      {note && <div className="mt-0.5 text-[8.5px] leading-3 text-term-dim">{note}</div>}
    </div>
  )
}
