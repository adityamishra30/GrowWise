# GrowWise India

> Interactive investment comparison engine and analytics platform for Indian retail investors to compare returns across Fixed Deposits (FD), Recurring Deposits (RD), Systematic Investment Plans (SIP), Public Provident Fund (PPF), and Equity Lumpsum—revealing **REAL returns after tax and inflation**.

---

## Overview

Most financial calculators in India present headline, pre-tax numbers without factoring in marginal tax slabs or inflation compounding. **GrowWise India** calculates and graphs real post-tax purchasing power across investment vehicles using the same underlying cash flows for an objective comparison.

GrowWise is strictly focused on **wealth growth and capital accumulation** (no loans, EMIs, or generic personal tax filing). It is designed exclusively as a responsive desktop-first web application.

---

## Monorepo Folder Structure

```
GrowWise/
├── engine/                # Shared TypeScript calculation engine (zero DOM/React dependencies)
│   ├── src/
│   │   ├── config/        # Versioned, data-driven tax and instrument rules
│   │   ├── core/          # Mathematical primitives (compounding, step-up, XIRR, inflation)
│   │   ├── instruments/   # Instrument-specific calculators (FD, RD, SIP, Lumpsum, PPF)
│   │   ├── tax/           # Slab-based and capital gains tax calculators
│   │   ├── types/         # TypeScript interfaces and return series schemas
│   │   └── format.ts      # Indian currency and compact number formatters (₹2,00,000, ₹5.4 L)
│   └── test/              # Vitest test suite and Phase 1 test specifications
│
├── web/                   # Web frontend (Vite + React + TypeScript + Tailwind CSS)
│   ├── src/
│   │   ├── components/    # Reusable UI controls, Navbar, Footer, and ThemeToggle
│   │   ├── features/      # Feature modules (calculators, comparator, rates)
│   │   ├── lib/           # Utility helpers and engine re-exports
│   │   ├── pages/         # Route pages (Home, Compare, Calculators, Learn, Advisor)
│   │   └── store/         # State management and theme context
│   └── tailwind.config.js # CSS variable tokens for Light/Dark themes and instrument palettes
│
├── backend/               # Django + Django REST Framework service (Phase 4 integration)
│   ├── growwise/          # Django project settings (DRF, Celery, Redis, PostgreSQL)
│   ├── rates/             # Bank FD/RD and sovereign rates app
│   ├── funds/             # Mutual fund NAV and benchmark data app
│   ├── accounts/          # User authentication and preferences app
│   ├── requirements.txt   # Python dependency specifications
│   └── docker-compose.yml # PostgreSQL 16 & Redis 7 local infrastructure
│
├── docs/                  # Architecture blueprints and design decisions
│   ├── PROJECT_BLUEPRINT.md # Master blueprint, release plan, and key rules
│   ├── DECISIONS.md       # Architecture Decision Records (ADRs)
│   └── design/            # Visual reference drop directory for Stitch UI exports
│
└── .github/workflows/
    └── ci.yml             # GitHub Actions CI (lint, typecheck, test, build)
```

---

## Quick Setup & Development

### Prerequisites

- **Node.js**: v22+ (configured in `.nvmrc`)
- **npm**: v10+
- **Python**: 3.11+ (for `backend/`)
- **Docker**: Optional, for running local PostgreSQL & Redis

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Engine Tests

```bash
npm run test
```

### 3. Start Web Dev Server

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### 4. Monorepo Scripts

- `npm run dev`: Start web frontend in development mode
- `npm run build`: Build all workspaces (`engine` and `web`)
- `npm run test`: Run calculation engine tests with Vitest
- `npm run typecheck`: Run TypeScript compiler checks across all workspaces
- `npm run lint`: Run ESLint across packages
- `npm run format`: Format source files with Prettier

### 5. Backend (Phase 4 Placeholder)

To spin up local Postgres and Redis:

```bash
cd backend
docker compose up -d
```

---

## Key Architectural Rules

1. **Engine as Single Source of Truth**: All mathematical equations, compounding models, and tax rules reside in `engine/`. The frontend and backend never re-implement calculation logic.
2. **Versioned Data-Driven Rules**: Tax regimes (pre/post Finance Act 2024), cess, and instrument rules are defined in timestamped JSON configuration files (`tax-rules.json`, `instrument-rules.json`).
3. **Web-Only Architecture**: Responsive web application designed with a 1440px desktop ceiling. No mobile apps or mobile tab navigation.
4. **Fair Comparison**: All instrument projections apply identical investor cash flows (lumpsum plus stepped-up monthly investment).
5. **Real Returns**: "Real" purchasing power accounts for cumulative inflation and discounts future rupee values back to today's purchasing power.
