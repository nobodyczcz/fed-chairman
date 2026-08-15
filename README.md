# FED CHAIRMAN — 美联储主席：宏观经济政策模拟器

A web-based monetary policy simulator where you play the Chair of the Federal Reserve. Built with React + TypeScript + Tailwind + Recharts; runs entirely in the browser (no backend) and deploys to GitHub Pages.

**This is not a "high inflation → hike" toy.** The core design:

- **Policy lags** — your stance hits demand through a 24-month distributed-lag kernel peaking at ~10 months. Today's data reflects yesterday's policy.
- **Noisy, revised data** — payrolls get initial prints + two revisions; GDP is quarterly; everything is published one month late.
- **Markets trade the expected path** — yields, equities and the dollar price your *future* policy, moved by statement language and press-conference answers, not just the rate.
- **Inflation anatomy** — services (wage-driven), shelter (~14-month lag from home prices), core goods (supply chains + dollar), energy. Supply-shock inflation does not respond to hikes.
- **Financial stability** — fast hikes create bank duration losses; stress can cascade into bank failures and a credit crunch.
- **Uncertainty about structure** — true r*, u* and the output gap are latent; you only see noisy staff estimates.

## Play

Six scenarios: Soft Landing, Stagflation, Banking Crisis, Recession, Expectations Unanchored, Productivity Boom. Each month: read the data → (annually) commit a 12-month forecast → set rate / balance sheet / statement language → hold the FOMC meeting → face the press. Scored on price stability, employment, growth, and financial stability at the end of your term.

## Development

```bash
npm install
npm run dev        # local dev server
npm run build      # production build → dist/
npm run montecarlo # model validation harness (N=850 → >10k sims)
```

The simulation engine (`src/engine/`) is fully separated from the UI and deterministic given a seed. All model sensitivities are centralized in `src/engine/params.ts`. `scripts/montecarlo.ts` runs thousands of 120-month simulations and asserts the model is non-degenerate (hikes don't always lower inflation, cuts don't always lift stocks, cycles vary, etc.).

## Deploy to GitHub Pages

Push to `main` on GitHub with Pages set to "GitHub Actions" (Settings → Pages → Source). The included workflow (`.github/workflows/deploy.yml`) builds and publishes automatically. The Vite base is `./`, so it works at any repo path.

## Model simplifications (stated per design brief)

- YoY inflation ≈ mean of the last 12 monthly annualized component rates (log-approximation).
- One FOMC meeting per month (real cadence is 8/year) to keep turn pacing simple.
- Rest of world is a single aggregate foreign policy rate + a global shock process.
- The banking sector is a single representative system with capital, duration losses, and a stress index.
