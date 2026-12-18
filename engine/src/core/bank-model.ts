import type {
  CalculationResult,
  CalculationSummary,
  MonthlyDataPoint,
  PayoutMode,
  TaxRuleVersion,
} from "../types/index.js";
import {
  calculateFisherRealReturn,
  calculateRealInvested,
  calculateRealValue,
} from "./inflation.js";
import { calculateMonthlyXIRR } from "./xirr.js";

export interface BankModelOptions {
  instrumentId: string;
  label: string;
  asOf: string;
  deposits: number[]; // Length N (start of month 0..N-1)
  annualRatePct: number; // e.g. 7.1 for 7.1%
  creditEveryMonths: number; // 3 for FD/RD, 12 for PPF
  isTaxExempt: boolean; // true for PPF
  taxRules: TaxRuleVersion;
  investorSlabRate?: number; // e.g. 0.30 for 30% slab
  annualInflationPct?: number; // e.g. 6.0 for 6%
  rejectedDeposits?: number;
  warnings?: string[];
  payoutMode?: PayoutMode; // cumulative | monthly_payout | quarterly_payout (FD only)
}

/**
 * Runs the deterministic Bank Compounding Model (FD, RD, PPF).
 */
export function runBankModel(options: BankModelOptions): CalculationResult {
  const {
    instrumentId,
    label,
    asOf,
    deposits,
    annualRatePct,
    creditEveryMonths,
    isTaxExempt,
    taxRules,
    investorSlabRate = 0.3,
    annualInflationPct = 6.0,
    rejectedDeposits = 0,
    warnings = [],
    payoutMode = "cumulative",
  } = options;

  const N = deposits.length;
  const rateDecimal = annualRatePct / 100;
  const monthlyRate = rateDecimal / 12;

  // Effective tax rate = slab * (1 + cess)
  const effectiveTaxRate = isTaxExempt ? 0 : investorSlabRate * (1 + taxRules.cessRate);

  // If payoutMode is monthly or quarterly payout (FD specific):
  if (payoutMode !== "cumulative") {
    return runBankPayoutModel(options, effectiveTaxRate);
  }

  // --- 1. UNTAXED RUN (Headline Series) ---
  const headlineValues: number[] = new Array(N + 1);
  let bHeadline = 0;
  let aHeadline = 0;

  for (let m = 0; m < N; m++) {
    bHeadline += deposits[m];
    headlineValues[m] = bHeadline + aHeadline;

    // Monthly accrual
    aHeadline += bHeadline * monthlyRate;

    // Credit at quarter/year boundary
    if ((m + 1) % creditEveryMonths === 0) {
      bHeadline += aHeadline;
      aHeadline = 0;
    }
  }
  // Month N terminal state
  headlineValues[N] = bHeadline + aHeadline;

  // --- 2. TAXED RUN (Post-Tax Series) ---
  const postTaxValues: number[] = new Array(N + 1);
  let bTaxed = 0;
  let aTaxed = 0;
  let interestAccruedInYear = 0;

  for (let m = 0; m < N; m++) {
    bTaxed += deposits[m];
    // Current post-tax value before this month's interest
    const accruedTaxUnpaid = effectiveTaxRate * interestAccruedInYear;
    postTaxValues[m] = bTaxed + aTaxed - accruedTaxUnpaid;

    // Monthly accrual
    const monthInterest = bTaxed * monthlyRate;
    aTaxed += monthInterest;
    interestAccruedInYear += monthInterest;

    // Crediting boundary (quarterly or yearly)
    if ((m + 1) % creditEveryMonths === 0) {
      bTaxed += aTaxed;
      aTaxed = 0;
    }

    // Annual tax deduction boundary (every 12th month end)
    if (!isTaxExempt && (m + 1) % 12 === 0) {
      const yearTax = effectiveTaxRate * interestAccruedInYear;
      bTaxed -= yearTax;
      interestAccruedInYear = 0;
    }
  }
  // Month N terminal state
  const remainingTaxUnpaid = !isTaxExempt ? effectiveTaxRate * interestAccruedInYear : 0;
  postTaxValues[N] = bTaxed + aTaxed - remainingTaxUnpaid;

  // --- 3. BUILD SERIES & SUMMARY ---
  const series: MonthlyDataPoint[] = [];
  let cumulativeNominalInvested = 0;

  for (let m = 0; m <= N; m++) {
    if (m < N) {
      cumulativeNominalInvested += deposits[m];
    }
    const headline = headlineValues[m];
    const postTax = postTaxValues[m];
    const real = calculateRealValue(postTax, annualInflationPct, m);
    const realInvested = calculateRealInvested(deposits, annualInflationPct, m < N ? m : N - 1);

    series.push({
      month: m,
      invested: cumulativeNominalInvested,
      headlineValue: headline,
      postTaxValue: postTax,
      realValue: real,
      realInvested,
    });
  }

  const finalPoint = series[N];
  const totalInvested = cumulativeNominalInvested;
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
    rejectedDeposits,
    warnings,
  };

  return {
    instrumentId,
    label,
    asOf,
    series,
    summary,
  };
}

/**
 * Handles FD payout modes where interest is paid out periodically rather than compounded.
 */
function runBankPayoutModel(
  options: BankModelOptions,
  effectiveTaxRate: number
): CalculationResult {
  const {
    instrumentId,
    label,
    asOf,
    deposits,
    annualRatePct,
    annualInflationPct = 6.0,
    rejectedDeposits = 0,
    warnings = [],
    payoutMode = "monthly_payout",
  } = options;

  const N = deposits.length;
  const rateDecimal = annualRatePct / 100;
  const monthlyRate = rateDecimal / 12;

  const isMonthly = payoutMode === "monthly_payout";
  const payoutEveryMonths = isMonthly ? 1 : 3;

  // Interest is paid out rather than compounded, so it accrues on the running
  // deposit balance. Reading only deposits[0] discarded every deposit after
  // month 0, which left totalInvested and realInvested disagreeing with each other.
  const series: MonthlyDataPoint[] = [];
  let balance = 0;
  let cumulativeInvested = 0;
  let paidOutPreTax = 0;
  let accruedPreTax = 0;
  let lastPayoutPreTax = 0;

  for (let m = 0; m <= N; m++) {
    if (m < N) {
      balance += deposits[m];
      cumulativeInvested += deposits[m];
    }

    // Payouts are treated as cash held aside, not reinvested.
    const interestToDate = paidOutPreTax + accruedPreTax;
    const headline = balance + interestToDate;
    const postTax = balance + interestToDate * (1 - effectiveTaxRate);
    const real = calculateRealValue(postTax, annualInflationPct, m);
    const realInvested = calculateRealInvested(deposits, annualInflationPct, m < N ? m : N - 1);

    series.push({
      month: m,
      invested: cumulativeInvested,
      headlineValue: headline,
      postTaxValue: postTax,
      realValue: real,
      realInvested,
    });

    if (m < N) {
      accruedPreTax += balance * monthlyRate;
      if ((m + 1) % payoutEveryMonths === 0) {
        lastPayoutPreTax = accruedPreTax;
        paidOutPreTax += accruedPreTax;
        accruedPreTax = 0;
      }
    }
  }

  const finalPoint = series[N];
  const totalInvested = cumulativeInvested;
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
    rejectedDeposits,
    warnings,
  };

  return {
    instrumentId,
    label,
    asOf,
    series,
    summary,
    payoutDetails: {
      mode: payoutMode,
      // With recurring deposits the payout grows as the balance grows, so this
      // reports the most recent period's payout rather than a fixed figure.
      payoutPerPeriod: lastPayoutPreTax * (1 - effectiveTaxRate),
      totalPayoutsReceived: paidOutPreTax * (1 - effectiveTaxRate),
      principal: totalInvested,
    },
  };
}
