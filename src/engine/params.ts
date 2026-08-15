// ─────────────────────────────────────────────────────────────────────────────
// All core model sensitivities live here (per prompt §34) so the model can be
// tuned in one place. Units: rates/inflation in annualized %, gaps in % of
// potential GDP, unemployment in %.
// ─────────────────────────────────────────────────────────────────────────────

export const P = {
  // ── Policy transmission ────────────────────────────────────────────────────
  // Distributed lag kernel (months since policy stance change → weight on
  // aggregate demand). Peaks around 9–12 months, tail to 24 months.
  // This is THE core "long and variable lags" mechanism.
  policyLagKernel: buildLagKernel(),
  // How strongly a 1pp restrictive stance (real rate above r*) reduces demand
  // growth at the kernel peak (annualized pp of GDP growth).
  stance_to_demand: 1.55,
  // Housing responds faster: separate short kernel weight
  housingLagKernel: buildHousingKernel(),
  mortgage_to_housing: 2.6, // 1pp mortgage rate ↑ → residential inv. growth ↓ (pp, distributed)

  // ── Financial conditions index (FCI) composition ──────────────────────────
  fci_w_realrate: 0.4,
  fci_w_spread: 0.28,
  fci_w_equity: 0.16,
  fci_w_dollar: 0.08,
  fci_w_mortgage: 0.08,
  // effective stance = blend of policy-rate gap and market FCI
  stance_w_rategap: 0.55,
  stance_w_fci: 0.45,

  // ── Output gap dynamics ───────────────────────────────────────────────────
  outputgap_persistence: 0.985,
  demand_noise_sd: 0.55, // annualized pp on demand growth

  // ── Okun / labor market ───────────────────────────────────────────────────
  okun_coef: 0.45, // u-gap ≈ -0.45 × output gap in steady state
  u_adjust_up: 0.16, // unemployment rises fast (layoffs are quick)
  u_adjust_down: 0.065, // ...but falls slowly (hiring is slow) — asymmetry
  u_noise_sd: 0.045,
  laborforce_monthly_growth_k: 75, // trend payroll breakeven, thousands
  payroll_per_ugap: 1700, // Δu of 0.1pp ≈ 170k jobs (labor force ~168M)
  payroll_noise_sd: 55, // true monthly noise, thousands
  payroll_report_noise_sd: 65, // initial-print measurement error, thousands

  // ── Wages ─────────────────────────────────────────────────────────────────
  wage_persistence: 0.88,
  wage_phillips: 0.55, // sensitivity to labor tightness (u* − u)
  wage_openings_coef: 0.25,

  // ── Inflation block (monthly annualized components) ───────────────────────
  svc_persistence: 0.86,
  svc_wage_passthrough: 0.55, // services ex shelter driven by unit labor costs
  svc_gap_coef: 0.22,
  svc_noise_sd: 0.35,

  shelter_persistence: 0.93, // shelter is extremely sticky
  shelter_hp_passthrough: 0.32, // lagged home-price growth → shelter CPI
  shelter_hp_lag: 14, // months of lag from home prices to shelter inflation
  shelter_noise_sd: 0.25,

  goods_persistence: 0.6,
  goods_supply_coef: 2.6, // supply shocks hit goods hardest
  goods_dollar_coef: -0.07, // dollar appreciation → cheaper imports
  goods_gap_coef: 0.3,
  goods_meanrev_to: 0.2, // core goods inflation trends slightly above zero
  goods_noise_sd: 0.55,

  energy_meanrev: 0.25,
  energy_supply_coef: 9.0,
  energy_noise_sd: 3.2,

  // core PCE weights (approx. real composition)
  pce_w_svc: 0.58,
  pce_w_shelter: 0.17,
  pce_w_goods: 0.25,
  // core CPI weights shelter much more heavily → CPI runs above PCE
  cpi_w_svc: 0.36,
  cpi_w_shelter: 0.43,
  cpi_w_goods: 0.21,
  headline_energy_weight: 0.14,

  // ── Inflation expectations & credibility ─────────────────────────────────
  exp_adapt: 0.09, // short-run expectations chase realized inflation
  exp_anchor_pull: 0.05, // pull toward 2% target, scaled by credibility
  longexp_adapt: 0.015, // long-run expectations move very slowly
  credibility_gain: 0.012, // regained when inflation near target
  credibility_loss: 0.02, // lost when |core − 2| large for long
  unanchor_threshold: 3.6, // long-run expectations above this = de-anchoring risk

  // ── r* and potential ──────────────────────────────────────────────────────
  rstar_base: 0.6, // real neutral rate baseline
  rstar_prod_coef: 0.45,
  rstar_drift_sd: 0.03,
  rstar_estimate_noise: 0.45, // the Fed never observes true r*
  potential_growth_base: 1.05, // + productivity trend ≈ 2%
  ustar_drift_sd: 0.02,

  // ── Market expectations / term structure ─────────────────────────────────
  mkt_exp_adapt: 0.38, // how fast market path converges to its own forecast
  guidance_shift: 0.32, // hawkish/dovish statement moves expected path (pp)
  presser_shift: 0.15, // press-conference tone moves path (pp)
  tp10_base: 0.55, // 10y term premium baseline
  tp_qt_coef: 0.3, // QT raises term premium, QE lowers
  tp_infl_uncert_coef: 0.14,
  mortgage_spread_base: 1.75,
  credit_spread_base: 1.3,

  // ── Equities / dollar / gold ──────────────────────────────────────────────
  spx_earnings_beta: 2.6, // earnings growth follows nominal GDP with beta
  spx_rate_duration: 3.4, // %Δ per 1pp surprise rise in 10y
  spx_spread_beta: 5.0,
  spx_noise_sd: 2.6,
  dxy_rate_diff_beta: 2.6,
  dxy_riskoff_beta: 1.4,
  dxy_meanrev: 0.02,
  dxy_noise_sd: 1.0,

  // ── Housing market ────────────────────────────────────────────────────────
  hp_momentum: 0.55,
  hp_affordability: -1.15, // real mortgage burden → home price growth
  hp_lockin_coef: 0.35, // low locked-in mortgages restrict supply, support prices
  hp_noise_sd: 0.9,

  // ── Banking system ────────────────────────────────────────────────────────
  bank_duration_loss: 2.1, // capital loss per pp rapid 10y rise
  bank_loss_amortize: 0.045, // losses pull to par over time
  bank_default_u_coef: 0.9, // unemployment-driven credit losses
  bank_earnings_rebuild: 0.28,
  bank_stress_crisis_threshold: 72,
  credit_crunch_demand_hit: 2.6, // annualized pp demand hit in a credit crunch

  // ── Fiscal / political ────────────────────────────────────────────────────
  fiscal_impulse_base: 0.1,
  political_decay: 0.93,

  // ── Shock AR(1) persistences ──────────────────────────────────────────────
  ar_supply: 0.88,
  ar_demand: 0.9,
  ar_financial: 0.82,
  ar_global: 0.92,
  ar_productivity: 0.985,
}

// Demand kernel: 24-month distributed lag, hump-shaped, peak ~10 months.
function buildLagKernel(): number[] {
  const k: number[] = []
  for (let m = 0; m < 24; m++) {
    // gamma-like hump
    k.push(Math.pow(m + 1, 1.9) * Math.exp(-(m + 1) / 4.4))
  }
  const s = k.reduce((a, b) => a + b, 0)
  return k.map((x) => x / s)
}

// Housing kernel: faster, peak ~4 months, 12-month tail.
function buildHousingKernel(): number[] {
  const k: number[] = []
  for (let m = 0; m < 12; m++) {
    k.push(Math.pow(m + 1, 1.2) * Math.exp(-(m + 1) / 2.2))
  }
  const s = k.reduce((a, b) => a + b, 0)
  return k.map((x) => x / s)
}
