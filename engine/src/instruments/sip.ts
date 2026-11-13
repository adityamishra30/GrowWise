import type { CashFlowParams } from "../types/cashflow.js";
import type { CalculationResult, MonthlyDataPoint, CalculationSummary } from "../types/series.js";
import { getInstrumentRule, getDefaultRates } from "../config/rules.js";

/**
 * Mutual Fund Systematic Investment Plan (SIP) calculator stub.
 * Compounding monthly with optional step-up and equity LTCG/STCG tax upon redemption.
 *
 * @param params Investment parameters (monthly deposit, step-up %, tenure, etc.)
 * @returns Month-by-month projection series and summary
 */
export function calculateSIP(params: CashFlowParams): CalculationResult {
  // TODO (Phase 1): Implement full monthly SIP compounded growth with step-up & LTCG exemption
  const rule = getInstrumentRule("sip");
  const defaults = getDefaultRates();
  const monthlyDeposit = params.monthlyDeposit ?? 5000;
  const tenureMonths = params.tenureMonths ?? 36;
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
    effectiveCagr: params.annualRate ?? defaults.rates.sip,
    realCagr: 0,
    tenureMonths,
  };

  return {
    series,
    summary,
    asOf,
    instrumentId: "sip",
    notes: [
      rule?.lockInText ?? "Market-linked returns compounded monthly.",
      "Equity LTCG taxed at 12.5% above ₹1.25L exemption; STCG at 20% + 4% cess.",
    ],
  };
}
