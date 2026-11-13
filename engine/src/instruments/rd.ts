import type { CashFlowParams } from "../types/cashflow.js";
import type { CalculationResult, MonthlyDataPoint, CalculationSummary } from "../types/series.js";
import { getInstrumentRule, getDefaultRates } from "../config/rules.js";

/**
 * Recurring Deposit (RD) investment calculator stub.
 * Compounding quarterly per Indian banking convention.
 *
 * @param params Investment parameters (monthly deposit, tenure, slab, etc.)
 * @returns Month-by-month projection series and summary
 */
export function calculateRD(params: CashFlowParams): CalculationResult {
  // TODO (Phase 1): Implement quarterly compounding RD formula
  const rule = getInstrumentRule("rd");
  const defaults = getDefaultRates();
  const monthlyDeposit = params.monthlyDeposit ?? 5000;
  const tenureMonths = params.tenureMonths ?? 12;
  const asOf = params.asOfDate ?? defaults.asOf;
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
    postTaxValue: totalInvested,
    realValue: totalInvested,
    headlineGain: 0,
    postTaxGain: 0,
    realGain: 0,
    totalTaxDeducted: 0,
    inflationLoss: 0,
    effectiveCagr: params.annualRate ?? defaults.rates.rd,
    realCagr: 0,
    tenureMonths,
  };

  return {
    series,
    summary,
    asOf,
    instrumentId: "rd",
    notes: [
      rule?.lockInText ?? "Quarterly compounding per Indian bank standard formula.",
      "RD interest is taxable annually at marginal income tax slab rates.",
    ],
  };
}
