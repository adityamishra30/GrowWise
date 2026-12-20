# GrowWise India

Compare FD, RD, SIP, PPF and equity lumpsum on what you actually keep: **returns after tax and inflation, in today's rupees.**

[![CI](https://github.com/adityamishra30/GrowWise/actions/workflows/ci.yml/badge.svg)](https://github.com/adityamishra30/GrowWise/actions/workflows/ci.yml) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6) ![Node](https://img.shields.io/badge/node-22%2B-339933)

> Educational tool, not financial advice. See [Limitations](#limitations).

## Why this exists

Most Indian calculators show the headline number. A 7% FD does not mean 7% to you. Interest is taxed at your slab, and prices rise every year.

For ₹1,00,000 in a 7% FD for one year, a 30% slab investor ends with about ₹1,04,944 after tax. In today's money, with 6% inflation, that is about ₹99,004, which is **less than the amount invested**. GrowWise shows this number for every instrument, side by side, using the same cash flows.

## What it does

- **Compare** FD, RD, SIP, PPF and lumpsum on identical investor cash flows (lumpsum plus a stepped-up monthly amount). When PPF hits its ₹1,50,000 annual cap, the verdict ranks by annualised real return instead of final value.
- **Disclosed equity fund costs**: Direct (0.5%) / Regular (1.5%) toggle and editable expense ratio on the Master Comparator, persisted in the share link.
- **Five calculators**, one per instrument, with year-by-year schedules.
- **Real returns and inflation** views that discount future rupees to today's purchasing power.
- **Shareable scenarios**: every input on the compare page lives in the URL.
- **Indian formatting** throughout (₹2,00,000 and ₹5.4 L), light and dark themes.

## Design decisions

The engine is the only place maths exists. Each decision below has an ADR in [`docs/DECISIONS.md`](docs/DECISIONS.md).

| Decision                                             | Why                                                                        |
| ---------------------------------------------------- | -------------------------------------------------------------------------- |
| Engine has zero DOM or React dependencies            | Maths is testable alone, and the UI can never drift from it                |
| Tax and instrument rules are versioned JSON          | Rule changes (for example Finance Act 2024) are data edits, not code edits |
| RD compounds quarterly (ADR 002)                     | Matches how Indian banks compute RD interest                               |
| One cash-flow baseline for all instruments (ADR 003) | Same stepped-up cash flows (PPF capped at ₹1.5L/yr); unequal capital ranks by real return |
| "Real" means today's rupees (ADR 005)                | Easier to reason about than future-rupee figures                           |

## How correct is it?

Numbers are checked three ways. Details and the manual bank-calculator checklist are in [`docs/VALIDATION.md`](docs/VALIDATION.md).

| Check                             | Example                                                                                   |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| Closed-form formulas              | ₹1,00,000 at 12% for 10 years gives ₹3,10,584.82 in both the formula and the engine       |
| Independent Python implementation | 11 scenarios in `engine/test/golden.json`, matched within `1e-5` relative tolerance       |
| Regression & invariant tests      | 24 regression + 8 `fast-check` property tests checking monotonicity, caps, and bounds     |

The engine currently has **89 passing tests** across 7 test files (**97.14%** statements, **85.37%** branches, **100%** functions, **97.92%** lines), enforced in CI with `npm run coverage`.

## Performance

Routes are code-split with `React.lazy` and vendor libraries are split via Vite `manualChunks`. Measured from the latest production build (`npm run build`):

| Chunk                              | Raw size     | Gzip size    |
| ---------------------------------- | ------------ | ------------ |
| App entry (`index-*.js`)           | 90.64 kB     | 24.22 kB     |
| React vendor (`react-*.js`)        | 181.93 kB    | 59.96 kB     |
| Charts vendor (`recharts-*.js`)    | 457.17 kB    | 120.62 kB    |
| Icons vendor (`icons-*.js`)        | 25.43 kB     | 5.51 kB      |
| Master Comparator (`Compare-*.js`) | 52.50 kB     | 12.34 kB     |
| Goal Planner (`GoalPlanner-*.js`)  | 14.70 kB     | 4.93 kB      |
| Individual calculators (each)      | 7.02–9.44 kB | 3.04–3.84 kB |
| Stylesheet (`index-*.css`)         | 42.54 kB     | 8.04 kB      |

## Architecture

```text
engine/   TypeScript calculation engine (no DOM, no React)
  config/       versioned tax and instrument rules (JSON)
  core/         compounding, step-up, XIRR, inflation, validation
  instruments/  fd, rd, sip, lumpsum, ppf, comparator
web/      Vite + React + TypeScript + Tailwind
docs/     ADRs, validation notes, architecture notes, design references
backend/  Django 5.2 scaffold (not wired in, see Limitations)
scripts/  Repository checks (e.g. minimum 12px font-size check)
```

The detailed technical overview is in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

Data flow: `config JSON -> engine -> web`. The web app imports the engine directly and never re-implements maths.

## Run locally

Requires Node 22+.

```bash
npm ci
npm run dev        # http://localhost:5173
```

| Command                                       | What it does                               |
| --------------------------------------------- | ------------------------------------------ |
| `npm test`                                    | Run the 89 engine tests (Vitest)           |
| `npm run test:web`                            | Run the 22 web tests (Vitest + RTL)        |
| `npm run coverage`                            | Run engine tests + coverage thresholds     |
| `npm run golden`                              | Regenerate `engine/test/golden.json`       |
| `npm run sitemap`                             | Regenerate `web/public/sitemap.xml`        |
| `npm run lint`                                | ESLint across workspaces + min 12px check  |
| `npm run typecheck`                           | TypeScript check across workspaces         |
| `npm run format:check`                        | Prettier check                             |
| `npm run build`                               | Production build                           |

## Deploy

The repository ships with [`vercel.json`](vercel.json) configured for a single-page-app build (`npm run build` → `web/dist`) with a rewrite rule so deep links (e.g. `/compare`, `/goal-planner`, `/calculators/sip`) serve `index.html` instead of 404.

1. Import the repository into Vercel (or any static host serving `web/dist` with SPA fallback).
2. Copy [`web/.env.example`](web/.env.example) if configuring environment variables:
   - `VITE_AUTH_MODE`: defaults to `demo` (browser-only `localStorage` mock OTP).
   - `VITE_ANALYTICS_DOMAIN`: leave empty to keep analytics completely disabled (default). Set to your domain (e.g. `growwise.in`) to enable the optional cookie-free Plausible-style script.
3. Run `npm run sitemap` whenever adding a new public route so `web/public/sitemap.xml` stays in sync.

## Limitations

- **Rates are defaults, not live.** Bank rates come from `engine/src/config/default-rates.json`. Update them before relying on any result.
- **Sign-in is a local demo.** Login uses a mock OTP and `localStorage` (ADR 006). There is no real account system or server.
- **Backend is a scaffold.** `backend/` has Django 5.2 apps with empty models and views, plus a Docker Compose file for Postgres and Redis. Nothing in the web app calls them yet.
- **Not validated against bank calculators.** Banks differ in day-count and rounding, so small differences are expected.
- **Not financial advice.** Tax rules are simplified to slab rates and equity capital gains. Check with a qualified adviser.

## Roadmap

1. Wire a real rates endpoint into the Django backend, with tests in CI.
2. Complete the manual bank-calculator comparison checklist in `docs/VALIDATION.md`.
3. Add web component tests and a browser smoke test.
