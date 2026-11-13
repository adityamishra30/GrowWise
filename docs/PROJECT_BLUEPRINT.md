# GrowWise India — Project Blueprint

## 1. Executive Summary & Vision

**GrowWise India** is an interactive wealth analytics platform built specifically for Indian retail investors. While conventional calculators display pre-tax, nominal headline returns, GrowWise plots **REAL returns**—quantifying the dual drag of **direct taxation** and **cumulative inflation** across multiple asset classes on a single interactive comparison graph.

GrowWise is strictly dedicated to **wealth accumulation and capital growth**. It deliberately excludes liabilities, loans, EMIs, and generic personal tax planning tools.

---

## 2. Core Architectural Principles (Non-Negotiable Rules)

1. **Engine as the Single Source of Truth**:
   The calculation package (`@growwise/engine`) contains 100% of the mathematical, compounding, tax slab, and inflation discounting formulas. The frontend UI and backend services NEVER re-implement calculation formulas.

2. **Versioned, Data-Driven Tax & Rule Configuration**:
   Statutory tax provisions (Finance Act 2018, Finance (No. 2) Act 2024, cess, indexation changes, Section 80C caps) and baseline instrument rules live in timestamped JSON configuration files with `effectiveFrom` dates. Formulas never hard-code tax percentages or exemption ceilings.

3. **AI Explains, Never Calculates**:
   The AI Advisor interprets and contextualizes deterministic outputs emitted by the calculation engine. The language model never performs arithmetic or calculates projected numbers.

4. **Temporal Integrity ("As Of" Transparency)**:
   Every rate, NAV, tax slab, and calculation output displayed anywhere on the platform carries an explicit "as of [Date]" stamp. Illustrative rates are explicitly segregated from government-notified rates (e.g. PPF).

5. **Strictly Educational Copy (Regulatory Compliance)**:
   All interface text, tooltips, and explanations remain educational, objective, and illustrative. The platform never issues directive financial advice, product solicitations, or specific stock/fund purchase recommendations.

---

## 3. Technology Stack

| Layer                  | Technology                                  | Rationale                                                              |
| ---------------------- | ------------------------------------------- | ---------------------------------------------------------------------- |
| **Monorepo**           | npm Workspaces                              | Native, zero-overhead multi-package management                         |
| **Calculation Engine** | TypeScript 5.7+ (Strict), Vitest            | Platform-agnostic, zero-DOM, high-speed pure mathematical calculations |
| **Web Frontend**       | Vite, React 18, TypeScript, Tailwind CSS v3 | Fast bundling, reactive state, component isolation                     |
| **Styling & Theme**    | CSS Variables + Tailwind Tokens             | Light / Dark theme support with persistent localStorage state          |
| **Typography**         | `@fontsource-variable/inter` (Self-hosted)  | Zero external network calls, privacy-safe, offline-ready               |
| **Data Visualization** | Recharts                                    | Declarative SVG charting for multi-instrument time series              |
| **Icons**              | `lucide-react`                              | Tree-shakeable, clean visual vocabulary                                |
| **Backend (Phase 4)**  | Django 5.1, Django REST Framework           | Mature ORM, data management, AMFI NAV scraping pipelines               |
| **Worker / Queue**     | Celery 5.4 + Redis 7                        | Asynchronous scheduled rate updates and scraping jobs                  |
| **Database**           | PostgreSQL 16                               | Relational consistency for rates, funds, and user profiles             |
| **CI / Automation**    | GitHub Actions                              | Automated linting, typechecking, vitest suite, and production build    |

---

## 4. Web-Only Architectural Decision

GrowWise India is designed from the ground up as a **responsive web application** optimized for desktop viewports up to 1440px wide, with seamless scaling for tablet and mobile browsers.

- **No Mobile App / Expo / React Native**: There will be no iOS/Android native packages, Expo modules, bottom tab bars, or mobile-only application shells.
- **Deep Desktop Utility**: Comparing multi-instrument financial graphs with 5 simultaneous curves, toggles for inflation and tax brackets, and tabular breakdowns requires rich screen estate best served by the browser.

---

## 5. Release Roadmap

```mermaid
flowchart LR
    v0["Phase 0: Foundation"] --> v1["v0.1: Core Comparison"]
    v1 --> v2["v0.2: Extended Tools"]
    v2 --> v3["v0.3: Live Feeds"]
    v3 --> v4["v1.0: Full Platform"]
    v4 --> beyond["Beyond v1.0"]
```

### Phase 0: Foundation (Current)

- Monorepo structure (`engine`, `web`, `backend`, `docs`, `.github`)
- Engine types (`MonthlyDataPoint`, `CalculationSummary`, `CalculationResult`, `CashFlowParams`)
- Versioned configuration (`tax-rules.json`, `instrument-rules.json`, `default-rates.json`)
- Indian numbering formatters (`₹2,00,000`, `₹5.4 L`, `₹1.25 Cr`)
- Tailwind tokenized Light/Dark theme with `localStorage` persistence
- Desktop layout with responsive Navbar, Footer, and placeholder routes

### Version 0.1: Core Comparison Engine

- Fully implemented mathematical formulas in `@growwise/engine`
- Five primary calculators: Bank FD, Bank RD, Mutual Fund SIP, Equity Lumpsum, Sovereign PPF
- Master Comparator: Recharts interactive comparison graph
- Real Returns & Inflation Erosion visualizers

### Version 0.2: Extended Calculators & Sharing

- Additional instruments (National Pension System - NPS, Sukanya Samriddhi Yojana - SSY, Senior Citizen Savings Scheme - SCSS)
- Goal-based wealth planner (Target Corpus → Required Monthly SIP / Deposit)
- URL-encoded shareable scenarios and PDF report export

### Version 0.3: Live Rates & Fund Feeds (Backend Activation)

- Automated AMFI mutual fund daily NAV scraping
- Scheduled bank FD rate scrapers and Ministry of Finance small savings notifications
- Real-time Redis cache and Django REST Framework endpoints

### Version 1.0: Accounts, Alerts & AI Advisor

- User authentication, saved comparison workspaces, and custom portfolio modeling
- Email and webhook alerts for rate hikes or tax law amendments
- Contextual AI Advisor: Natural language explanations of comparison graph insights

### Beyond v1.0: Scale & Regional Expansion

- Multilingual localization: Hindi (हिंदी) and major regional Indian languages
- Historical backtesting engine against NIFTY 50 TRI and Sensex
- End-to-end portfolio tracking and tax-harvesting scenario builder
