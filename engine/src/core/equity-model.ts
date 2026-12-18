import type {
  CalculationResult,
  CalculationSummary,
  MonthlyDataPoint,
  TaxRuleVersion,
} from "../types/index.js";
import {
  calculateFisherRealReturn,
  calculateRealInvested,
  calculateRealValue,
} from "./inflation.js";
import { calculateMonthlyXIRR } from "./xirr.js";

export interface EquityModelOptions {
  instrumentId: string;
  label: string;
  asOf: string;
  deposits: number[]; // Length N (k = 0..N-1)
  annualRatePct: number; // e.g. 12.0 for 12%
  expenseRatioPct?: number; // e.g. 0.5 for 0.5%
  taxRules: TaxRuleVersion;
  annualInflationPct?: number;
  applyTax?: boolean; // default true
  generateScenarioBands?: boolean; // default true for SIP/Lumpsum
  scenarioSpread?: {
    conservative: number; // e.g. -4
    optimistic: number; // e.g. +3
  };
}

/**
 * Runs the deterministic Lot-Based Equity Growth & Capital Gains Model (SIP, Lumpsum).
 */
export function runEquityModel(options: EquityModelOptions): CalculationResult {
  const {
    instrumentId,
    label,
    asOf,
    deposits,
    annualRatePct,
    expenseRatioPct = 0.5,
    taxRules,
    annualInflationPct = 6.0,
    applyTax = true,
    generateScenarioBands = true,
    scenarioSpread = { conservative: -4, optimistic: 3 },
  } = options;

  const N = deposits.length;
  const netAnnualRate = (annualRatePct - expenseRatioPct) / 100;
  // Monthly rate: (1 + netRate)^(1/12) - 1
  const monthlyRate = Math.pow(1 + Math.max(-0.99, netAnnualRate), 1 / 12) - 1;

  const series = computeEquitySeries({
    deposits,
    monthlyRate,
    taxRules,
    annualInflationPct,
    applyTax,
    tenureMonths: N,
  });

  const finalPoint = series[N];
  const totalInvested = deposits.reduce((s, d) => s + d, 0);
  const headlineValue = finalPoint.headlineValue;
  const headlineProfit = headlineValue - totalInvested;
  const postTaxValue = finalPoint.postTaxValue;
  const postTaxProfit = postTaxValue - totalInvested;
  const taxImpact = headlineValue - postTaxValue;
  const realValue = finalPoint.realValue;
  const realInvested = finalPoint.realInvested;
  const realProfit = realValue - realInvested;

  const headlineXirr = calculateMonthlyXIRR(deposits, headlineValue, N);
  const postTaxXirr = calculateMonthlyXIRR(deposits, postTaxValue, N);
  const realReturn = calculateFisherRealReturn(postTaxXirr, annualInflationPct);

  const summary: CalculationSummary = {
    totalInvested,
    headlineValue,
    headlineProfit,
    postTaxValue,
    postTaxProfit,
    taxImpact,
    realValue,
    realInvested,
    realProfit,
    headlineXirr,
    postTaxXirr,
    realReturn,
    rejectedDeposits: 0,
    warnings: [],
  };

  let scenarioBands: { conservative: MonthlyDataPoint[]; optimistic: MonthlyDataPoint[] } | undefined;

  if (generateScenarioBands) {
    const consRate = (annualRatePct + scenarioSpread.conservative - expenseRatioPct) / 100;
    const consMonthlyRate = Math.pow(1 + Math.max(-0.99, consRate), 1 / 12) - 1;
    const conservativeSeries = computeEquitySeries({
      deposits,
      monthlyRate: consMonthlyRate,
      taxRules,
      annualInflationPct,
      applyTax,
      tenureMonths: N,
    });

    const optRate = (annualRatePct + scenarioSpread.optimistic - expenseRatioPct) / 100;
    const optMonthlyRate = Math.pow(1 + Math.max(-0.99, optRate), 1 / 12) - 1;
    const optimisticSeries = computeEquitySeries({
      deposits,
      monthlyRate: optMonthlyRate,
      taxRules,
      annualInflationPct,
      applyTax,
      tenureMonths: N,
    });

    scenarioBands = {
      conservative: conservativeSeries,
      optimistic: optimisticSeries,
    };
  }

  return {
    instrumentId,
    label,
    asOf,
    series,
    summary,
    scenarioBands,
  };
}

interface ComputeEquitySeriesParams {
  deposits: number[];
  monthlyRate: number;
  taxRules: TaxRuleVersion;
  annualInflationPct: number;
  applyTax: boolean;
  tenureMonths: number;
}

function computeEquitySeries(params: ComputeEquitySeriesParams): MonthlyDataPoint[] {
  const { deposits, monthlyRate, taxRules, annualInflationPct, applyTax, tenureMonths } = params;
  const series: MonthlyDataPoint[] = [];

  let cumulativeNominal = 0;

  for (let m = 0; m <= tenureMonths; m++) {
    const depositLimit = m < tenureMonths ? m : tenureMonths - 1;
    if (m < tenureMonths) {
      cumulativeNominal += deposits[m];
    }

    let headlineValue = 0;
    let ltcgGains = 0;
    let stcgGains = 0;

    for (let k = 0; k <= depositLimit; k++) {
      const amount = deposits[k];
      if (amount <= 0) continue;

      const monthsHeld = m - k;
      const lotValue = amount * Math.pow(1 + monthlyRate, monthsHeld);
      headlineValue += lotValue;

      const gain = Math.max(0, lotValue - amount);
      // Section 2(42A): a holding of *not more than* 12 months is short-term,
      // so a lot held for exactly the threshold is STCG, not LTCG.
      if (monthsHeld > taxRules.equityHoldingPeriodMonths) {
        ltcgGains += gain;
      } else {
        stcgGains += gain;
      }
    }

    let postTaxValue = headlineValue;
    if (applyTax) {
      const taxableLtcg = Math.max(0, ltcgGains - taxRules.equityLtcgExemptionLimit);
      const baseTax =
        taxableLtcg * taxRules.equityLtcgRate + stcgGains * taxRules.equityStcgRate;
      const totalTax = baseTax * (1 + taxRules.cessRate);
      postTaxValue = headlineValue - totalTax;
    }

    const realValue = calculateRealValue(postTaxValue, annualInflationPct, m);
    const realInvested = calculateRealInvested(deposits, annualInflationPct, depositLimit);

    series.push({
      month: m,
      invested: cumulativeNominal,
      headlineValue,
      postTaxValue,
      realValue,
      realInvested,
    });
  }

  return series;
}
