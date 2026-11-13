import type { CashFlowParams } from "../types/cashflow.js";
import type { CalculationResult, MonthlyDataPoint, CalculationSummary } from "../types/series.js";
import { getInstrumentRule, getDefaultRates } from "../config/rules.js";

/**
 * Equity Lumpsum calculator stub.
 * Compounding monthly with terminal equity LTCG/STCG tax upon redemption.
 *
 * @param params Investment parameters (lumpsum amount, rate, tenure, etc.)
 * @returns Month-by-month projection series and summary
 */
export function calculateLumpsum(params: CashFlowParams): CalculationResult {
  // TODO (Phase 1): Implement full equity lumpsum compounding and post-tax redemption logic
  const rule = getInstrumentRule("lumpsum");
  const defaults = getDefaultRates();
  const principal = params.initialLumpsum ?? 100000;
  const tenureMonths = params.tenureMonths ?? 60;
  const asOf = params.asOfDate ?? defaults.asOf;

  const series: MonthlyDataPoint[] = [];
  for (let m = 1; m <= tenureMonths; m++) {
    series.push({
      month: m,
      invested: principal,
      headlineValue: principal,
      postTaxValue: principal,
      realValue: principal,
    });
  }

  const summary: CalculationSummary = {
    totalInvested: principal,
    headlineValue: principal,
    postTaxValue: principal,
    realValue: principal,
    headlineGain: 0,
    postTaxGain: 0,
    realGain: 0,
    totalTaxDeducted: 0,
    inflationLoss: 0,
    effectiveCagr: params.annualRate ?? defaults.rates.lumpsum,
    realCagr: 0,
    tenureMonths,
  };

  return {
    series,
    summary,
    asOf,
    instrumentId: "lumpsum",
    notes: [
      rule?.lockInText ?? "Market-linked lumpsum investment.",
      "LTCG taxed at 12.5% above ₹1.25 Lakh per financial year.",
    ],
  };
}
