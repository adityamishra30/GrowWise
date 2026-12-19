# Engine Validation

GrowWise verifies `@growwise/engine` with three automated checks and a manual bank-calculator checklist.

## 1. Closed-Form Formula Tests

`engine/test/phase1-known-values.test.ts` and `engine/test/engine.test.ts` verify exact mathematical identities and statutory Indian tax rules:

- **FD quarterly compounding:** ₹10,000 at 7.0% for 12 months = **₹10,718.59**; for 3 months = **₹10,175.00**.
- **Equity lumpsum compounding:** ₹1,00,000 at 12.0% for 10 years = **₹3,10,584.82** (0% expense ratio).
- **FD slab taxation:** ₹1,00,000 at 7.0% for 12 months at 30% slab + 4% cess leaves a post-tax gain of approximately **₹4,943.90**.
- **SIP annuity-due closed form:** Matches `P * (((1 + i)^n - 1) / i) * (1 + i)` using the monthly effective rate.
- **Equity capital gains (Finance Act 2024):** LTCG at 12.5% above ₹1,25,000 exemption + 4% cess for holdings strictly over 12 months (Section 2(42A)); STCG at 20% + 4% cess for holdings of 12 months or less.
- **Expense ratio impact:** Verifies `compare()` applies `expenseRatioPct` (0% vs 0.5% vs 1.5%) accurately to equity instruments.
- **PPF annual deposit cap:** Verifies deposits are capped at ₹1,50,000 per investment year both flat and with 10% annual step-up, with excess rejected and reported in `rejectedDeposits`.
- **Verdict ranking basis:** Ranks by `realValue` when total invested is equal across instruments, and by annualised `realReturn` when invested totals differ (such as when PPF hits its annual cap).
- **Fisher real return & inflation deflator:** Verified against `(1 + postTaxXirr) / (1 + inflation) - 1` and `postTaxValue / (1 + inflation)^years`.

## 2. Independent Python Golden Benchmark

`engine/scripts/golden.py` implements the same bank, equity, step-up, PPF cap, inflation, and XIRR models independently using only the Python standard library and generates `engine/test/golden.json` (11 scenarios).

The Vitest suite cross-checks the TypeScript engine against `golden.json` to within `1e-5` relative tolerance. Regenerate after any intentional math change with:

```bash
npm run golden
```

## 3. Regression & Invariant Tests

`engine/test/regression.test.ts` (24 tests) checks edge cases, input validation guards, monotonicity (`Real <= Post-Tax <= Headline`), scenario band ordering (`conservative <= expected <= optimistic`), and non-decreasing cumulative invested totals.

## Manual Checklist: Engine vs Bank Calculator

Fill this table in manually against published bank calculators before relying on exact paise figures (banks differ slightly in day-count and rounding conventions):

| Scenario | Bank | Bank result | Engine result | Difference | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| FD ₹1,00,000, 7.0%, 1 yr, cumulative | | | | | |
| FD ₹5,00,000, 7.1%, 5 yr, cumulative | | | | | |
| FD ₹2,00,000, 7.0%, 3 yr, quarterly payout | | | | | |
| RD ₹5,000/mo, 6.8%, 1 yr | | | | | |
| RD ₹10,000/mo, 6.8%, 5 yr | | | | | |
| PPF ₹1,50,000/yr, 7.1%, 15 yr | | | | | |
