import type { CashFlowParams } from "../types/cashflow.js";
import type { CalculationResult, MonthlyDataPoint, CalculationSummary } from "../types/series.js";
import { getInstrumentRule, getDefaultRates } from "../config/rules.js";

/**
 * Fixed Deposit (FD) investment calculator stub.
 * Computes quarterly compounding interest with annual tax deduction at investor slab rate.
 *
 * @param params Investment parameters (lumpsum amount, tenure, slab, etc.)
 * @returns Month-by-month projection series and summary
 */
export function calculateFD(params: CashFlowParams): CalculationResult {
  // TODO (Phase 1): Implement full quarterly compounding FD trajectory with TDS and annual slab tax
  const rule = getInstrumentRule("fd");
  const defaults = getDefaultRates();
  const principal = params.initialLumpsum ?? 100000;
  const rate = params.annualRate ?? defaults.rates.fd;
  const tenureMonths = params.tenureMonths ?? 12;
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
    effectiveCagr: rate,
    realCagr: 0,
    tenureMonths,
  };

  return {
    series,
    summary,
    asOf,
    instrumentId: "fd",
    notes: [
      rule?.lockInText ?? "Quarterly compounding per Indian bank guidelines.",
      "Interest is taxable at your applicable income tax slab rate.",
    ],
  };
}
