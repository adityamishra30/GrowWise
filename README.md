# GrowWise India

Compare FD, RD, SIP, PPF and equity lumpsum on what you actually keep: **returns after tax and inflation, in today's rupees.**

[![CI](https://github.com/adityamishra30/GrowWise/actions/workflows/ci.yml/badge.svg)](https://github.com/adityamishra30/GrowWise/actions/workflows/ci.yml) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6) ![Node](https://img.shields.io/badge/node-22%2B-339933)

> Educational tool, not financial advice. See [Limitations](#limitations).

## Why this exists

Most Indian calculators show the headline number. A 7% FD does not mean 7% to you. Interest is taxed at your slab, and prices rise every year.

For ₹1,00,000 in a 7% FD for one year, a 30% slab investor ends with about ₹1,04,944 after tax. In today's money, with 6% inflation, that is about ₹99,004, which is **less than the amount invested**. GrowWise shows this number for every instrument, side by side, using the same cash flows.

## What it does

- **Compare** FD, RD, SIP, PPF and lumpsum on identical investor cash flows (lumpsum plus a stepped-up monthly amount).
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
| One cash-flow baseline for all instruments (ADR 003) | A comparison is only fair if every option gets the same money              |
| "Real" means today's rupees (ADR 005)                | Easier to reason about than future-rupee figures                           |

## How correct is it?

Numbers are checked three ways, and all three run in CI. Details in [`docs/VALIDATION.md`](docs/VALIDATION.md).

| Check                             | Example                                                                                   |
| --------------------------------- | ----------------------------------------------------------------------------------------- |
| Closed-form formulas              | ₹1,00,000 at 12% for 10 years gives ₹3,10,584.82 in both the formula and the engine       |
| Independent Python implementation | 9 scenarios in `engine/test/golden.json`, matched to 1e-6                                 |
| Property-based tests (fast-check) | Tax never raises value, and real value never exceeds post-tax value, across random inputs |

The engine has 64 tests and 95% line coverage, with thresholds enforced in CI.

## Performance

Routes are code-split and charts load only where they are drawn.

|                       | Before           | After                                               |
| --------------------- | ---------------- | --------------------------------------------------- |
| Main JS bundle (gzip) | 239 KB, one file | 10 KB entry plus 60 KB React, page chunks on demand |
| Largest chunk         | 889 KB           | 457 KB (charts, loaded on the compare page only)    |

## Architecture

```
engine/   TypeScript calculation engine (no DOM, no React)
  config/       versioned tax and instrument rules (JSON)
  core/         compounding, step-up, XIRR, inflation
  instruments/  fd, rd, sip, lumpsum, ppf, comparator
web/      Vite + React + TypeScript + Tailwind
docs/     ADRs, validation notes, design references
backend/  Django scaffold (not wired in, see Limitations)
```

![GrowWise system design poster](docs/img/hld-poster.png)

The detailed technical version is in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

Data flow: `config JSON -> engine -> web`. The web app imports the engine directly and never re-implements maths.

## Run locally

Requires Node 22+.

```bash
npm ci
npm run dev        # http://localhost:5173
```

| Command                                       | What it does                      |
| --------------------------------------------- | --------------------------------- |
| `npm test`                                    | Engine tests                      |
| `npm run coverage`                            | Tests plus coverage thresholds    |
| `npm run golden`                              | Regenerate the Python golden file |
| `npm run lint` / `typecheck` / `format:check` | Static checks                     |
| `npm run build`                               | Production build                  |

## Limitations

- **Rates are defaults, not live.** Bank rates come from `engine/src/config/default-rates.json`. Update them before relying on any result.
- **Sign-in is a local demo.** Login uses a mock OTP and `localStorage` (ADR 006). There is no real account system or server.
- **Backend is a scaffold.** `backend/` has Django apps with empty models and views, plus a Docker Compose file for Postgres and Redis. Nothing uses them yet.
- **Not validated against bank calculators.** Banks differ in day-count and rounding, so small differences are expected.
- **Not financial advice.** Tax rules are simplified to slab rates and equity capital gains. Check with a qualified adviser.

## Roadmap

1. Wire a real rates endpoint into the Django backend, with tests in CI.
2. Compare numbers against published bank calculators.
3. Web component tests and a browser smoke test.
