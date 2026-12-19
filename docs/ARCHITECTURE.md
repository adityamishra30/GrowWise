# Architecture

GrowWise India is a web-only npm workspaces monorepo with a strict separation between calculation logic, UI presentation, and future backend services.

## Data Flow

```text
engine/src/config/*.json  -->  @growwise/engine  -->  web/ (React + Vite + Recharts)
```

All compounding, taxation, inflation discounting, XIRR, and ranking logic lives exclusively in `engine/`. The frontend imports `@growwise/engine` directly (via the workspace alias) and never re-implements financial math.

## Packages

### `engine/` (`@growwise/engine`)

Zero DOM and zero React dependencies. Tested with Vitest and cross-checked against an independent Python standard-library script (`engine/scripts/golden.py`).

- `src/config/` — Versioned JSON configuration with `effectiveFrom` dates:
  - `tax-rules.json` (Finance Act 2018 and Finance (No. 2) Act 2024 regimes)
  - `instrument-rules.json` (compounding cadence, lock-in, tax treatment, PPF cap)
  - `default-rates.json` (illustrative defaults, notified PPF rate, inflation, senior bonus, expense ratio defaults, equity scenario spread)
  - `banks.json` (generic bank categories with illustrative rates; no real bank names paired with invented quotes)
- `src/core/` — Pure models: `bank-model.ts` (FD, RD, PPF), `equity-model.ts` (lot-based SIP, Lumpsum), `step-up.ts`, `inflation.ts`, `xirr.ts`, `validate.ts`.
- `src/instruments/` — Instrument entry points (`fd`, `rd`, `sip`, `lumpsum`, `ppf`) and the `compare()` / `buildVerdict()` master comparator.
- `src/tax/` — `calculateFixedIncomeTax` and `calculateEquityTax`.
- `src/types/` — Canonical TypeScript interfaces in `src/types/index.ts` (re-exported by `src/types/config.ts`).
- `src/format.ts` — Indian numbering and compact currency helpers (`₹2,00,000`, `₹5.4 L`, `₹1.25 Cr`).

### `web/` (`growwise-web`)

Desktop-first responsive React 18 + Vite + TypeScript + Tailwind CSS v3 application.

- Self-hosted typography via `@fontsource-variable/inter` (no CDN fonts or Tailwind CDN scripts).
- Light/dark CSS variable themes with `localStorage` persistence.
- Route-level code splitting via `React.lazy` + `<Suspense>` and vendor `manualChunks` (`react`, `recharts`, `icons`).
- URL query parameter sync on `/compare` so every comparison input (including equity expense ratio) is shareable and restorable.
- Shared user simulation defaults (`taxSlab`, `inflation`, `isSenior`, `currency`) managed by `web/src/lib/preferences.ts` and persisted in `localStorage`.
- **Demo authentication (`web/src/lib/auth.ts`):** Passwordless OTP flow behind an `AuthService` interface stored in `localStorage`. **Not secure for production** — intended solely as a demo placeholder until replaced by the Django backend. The shortcut OTP `123456` is only accepted when `import.meta.env.DEV` is true.

### `backend/`

Django 5.2 + Django REST Framework scaffold (`accounts`, `funds`, `rates` apps) with SQLite fallback for local development and `docker-compose.yml` for Postgres + Redis. Not wired to the frontend yet.
