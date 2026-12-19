# Architecture Decision Records (ADRs)

This document formalizes foundational architectural decisions for GrowWise India.

---

## ADR 001: Web-Only Platform Strategy (No Mobile App)

### Status

Accepted

### Context

Financial calculation tools in the Indian market frequently attempt to release hybrid mobile apps (React Native, Flutter, Expo) that compromise graph density, comparison real estate, and ease of access.

### Decision

GrowWise India will be engineered exclusively as a **desktop-first responsive web application** with a 1440px maximum viewport container. We will not maintain React Native, Expo, mobile app shells, bottom tab bars, or mobile-specific codebases.

### Consequences

- Maximizes screen real estate for high-density multi-series Recharts visualizations.
- Eliminates app store review cycles and fragmented cross-platform dependencies.
- Retains full accessibility on mobile browsers through responsive CSS layout without native mobile overhead.

---

## ADR 002: Recurring Deposit (RD) Uses Quarterly Compounding

### Status

Accepted

### Context

Many generic recurring deposit calculators naively use simple interest or monthly compounding formulas ($A = P(1+r/n)^{nt}$). Indian scheduled commercial banks (SBI, HDFC, ICICI, etc.) operate under RBI conventions where RD interest compounds **quarterly**. In an RD, each monthly installment earns interest compounded quarterly for the remaining fraction of quarters.

### Decision

GrowWise RD calculations will default to **quarterly compounding** conforming to Indian banking practice. This setting is defined in and driven by `instrument-rules.json` rather than hardcoded in mathematical algorithms.

### Consequences

- Matches the exact maturity statements issued by Indian banks.
- Easily reconfigurable in `engine/src/config/instrument-rules.json` if regulatory guidelines evolve.

---

## ADR 003: Unified Cash Flow Baseline for Fair Comparison

### Status

Accepted

### Context

Comparing an FD with a SIP is traditionally distorted because FDs typically take a lumpsum deposit while SIPs take recurring monthly installments. Users cannot easily evaluate: _"If I have ₹1,00,000 upfront and can invest ₹10,000 every month with a 10% annual step-up, what is the best vehicle?"_

### Decision

The GrowWise Master Comparator applies the **exact same investor cash flows** (initial lumpsum + monthly contribution + stepped-up growth) across every instrument.

- For recurring instruments (RD, SIP, PPF): The initial lumpsum is invested on day 1 alongside recurring installments.
- For lumpsum instruments (FD): In comparator mode, either multiple FDs are booked sequentially or unified cash flow modeling is visualized transparently.

### Consequences

- Eliminates unfair bias between instruments.
- Enables true apples-to-apples wealth accumulation analysis.

### Amendment (Phase 1 — PPF Step-Up Parity & Ranking Basis)

- The comparator now applies the user's annual `stepUpPercentage` to **PPF as well**, so the statutory ₹1,50,000 annual deposit cap is the only difference between PPF's cash flows and the other instruments.
- In `buildVerdict()`, when every selected instrument receives the same `totalInvested`, instruments are ranked by final `realValue` (`rankedBy: "realValue"`). When invested amounts differ (for example when PPF's annual cap rejects excess deposits), instruments are ranked by annualised `realReturn` (`rankedBy: "realReturn"`) so unequal capital does not distort the comparison.

---

## ADR 004: Post-Tax Valuation Timing (Accrual vs. Realization)

### Status

Accepted

### Context

Different Indian assets trigger tax liabilities at different times:

- Bank FDs and RDs incur income tax **annually on accrual** at the investor's marginal slab rate (with TDS deducted at ₹40,000/₹50,000). Reinvested interest is diminished by the annual tax outflow.
- Equity Mutual Funds and Stocks incur capital gains tax **only upon redemption** (Section 112A / 111A). The pre-tax corpus compounds uninterrupted until exit.
- Sovereign PPF enjoys Section 10(11) **Exempt-Exempt-Exempt (EEE)** status, incurring zero annual or terminal tax.

### Decision

GrowWise engine projects:

1. **FD/RD**: Deducts annual tax from interest accrued at the end of each financial year, reducing compounding velocity.
2. **Equity (SIP & Lumpsum)**: Retains full gross compounding during the accumulation phase and deducts applicable LTCG/STCG tax (including the ₹1.25L exemption threshold) at the terminal point or redemption milestone.
3. **PPF**: Zero tax deducted.

### Consequences

- Accurately demonstrates the significant compounding advantage of tax deferral in equity over annual tax drag in fixed deposits.

---

## ADR 005: "Real" Purchasing Power Expressed in Today's Money

### Status

Accepted

### Context

A projected corpus of ₹1 Crore after 25 years sounds massive, but at 6% sustained annual inflation, ₹1 Crore will only buy what ₹23.3 Lakh buys today. Showing nominal figures without inflation adjustment misleads retail investors.

### Decision

GrowWise defines:
$$\text{Real Value} = \frac{\text{Post-Tax Value}}{(1 + i)^t}$$
where $i$ is the annual inflation rate (default 6.0%) and $t$ is tenure in years ($t = \text{months} / 12$). Every calculator presents both the nominal post-tax figure and the real purchasing power expressed in today's rupee terms.

### Consequences

- Retail investors instantly understand the erosion rate and can make decisions that preserve purchasing power.

---

## ADR 006: Stitch Design System & Local Auth Architecture

### Status

Accepted

### Context

GrowWise UI is aligned with Stitch design tokens and screens (`Project ID: 4030509579303822373`), featuring deep indigo brand surfaces (`#070235` / `#1e1b4b`), emerald gains (`#006c4a` / `#16a34a`), and instrument-specific visual identifiers (FD `#2563EB`, RD `#0D9488`, SIP `#16A34A`, PPF `#7C3AED`). The application requires stateful comparison sharing, profile preferences, and passwordless authentication prior to Django backend activation in Phase 4.

### Decision

1. **Design System**: Implemented clean React components matching Stitch layouts without external CDNs, using self-hosted `@fontsource-variable/inter` and Tailwind v3 CSS variables.
2. **Local Auth Engine**: Utilizes a browser `LocalAuthService` managing mock 6-digit OTP verification with active session tokens stored in `localStorage`.
3. **Deep State Serialization**: `/compare` syncs input vectors (`lumpsum`, `monthly`, `years`, `stepUp`, `taxSlab`, `inflation`, `instruments`) to URL search parameters for instantaneous 1-click sharing and scenario restoration.
4. **Data Sovereignty**: The Profile workspace provides immediate JSON export ("Download my data") and complete cryptographic local purge ("Wipe all local data").

### Consequences

- Zero server latency for demo and local evaluation.
- Full end-to-end functionality across all 7 user milestones without backend prerequisites.
- Drop-in upgrade path when Django backend auth endpoints are wired in Phase 4.
