import type { CashFlowParams } from "../types/cashflow.js";
import type { CalculationResult, MonthlyDataPoint, CalculationSummary } from "../types/series.js";
import { getInstrumentRule, getDefaultRates } from "../config/rules.js";

/**
 * Public Provident Fund (PPF) calculator stub.
 * Compounding yearly with sovereign guarantee, EEE tax status, 15-year lock-in, and ₹1,50,000 annual deposit ceiling.
 *
 * @param params Investment parameters (annual/monthly deposit, tenure)
 * @returns Month-by-month projection series and summary
 */
export function calculatePPF(params: CashFlowParams): CalculationResult {
  // TODO (Phase 1): Implement annual compounding, 15-year lock-in, and ₹1.5L cap validation
  const rule = getInstrumentRule("ppf");
  const defaults = getDefaultRates();
  const annualCap = rule?.annualDepositCap ?? 150000;
  const tenureMonths = Math.max(params.tenureMonths ?? 180, 180); // Minimum 15 years
  const asOf = params.asOfDate ?? defaults.asOf;

  // If monthly deposit exceeds annual cap, clamp to max ₹12,500/mo (₹1,50,000/yr)
  const monthlyDeposit = Math.min(params.monthlyDeposit ?? 10000, annualCap / 12);
  const totalInvested = monthlyDeposit * tenureMonths;

  const series: MonthlyDataPoint[] = [];
  for (let m = 1; m <= tenureMonths; m++) {
    const investedSoFar = monthlyDeposit * m;
    series.push({
      month: m,
      invested: investedSoFar,
      headlineValue: investedSoFar,
      postTaxValue: investedSoFar,
      realValue: investedSoFar,
    });
  }

  const summary: CalculationSummary = {
    totalInvested,
    headlineValue: totalInvested,
    postTaxValue: totalInvested, // EEE: tax free
    realValue: totalInvested,
    headlineGain: 0,
    postTaxGain: 0,
    realGain: 0,
    totalTaxDeducted: 0,
    inflationLoss: 0,
    effectiveCagr: defaults.rates.ppf,
    realCagr: 0,
    tenureMonths,
  };

  return {
    series,
    summary,
    asOf,
    instrumentId: "ppf",
    notes: [
      rule?.lockInText ?? "15-year lock-in with sovereign backing.",
      "EEE Status: Investment, accrued interest, and maturity proceeds are 100% tax-free under Section 80C & Section 10(11).",
    ],
  };
}
