import { getDefaultRates, getInstrumentRule, getTaxRules } from "../config/rules.js";
import { runBankModel } from "../core/bank-model.js";
import { buildDepositSchedule } from "../core/step-up.js";
import type { CalculationResult, EngineInput } from "../types/index.js";

/**
 * Fixed Deposit (FD) Calculator
 * Quarterly compounding with annual tax deduction on accrued interest.
 * Supports cumulative growth and period payout modes (monthly / quarterly).
 */
export function fd(input: EngineInput): CalculationResult {
  const defaults = getDefaultRates();
  const rule = getInstrumentRule("fd");
  const taxRules = getTaxRules(input.asOfDate);

  const baseRate = input.annualRate ?? defaults.rates.fd;
  const seniorBonus = input.isSeniorCitizen ? defaults.seniorBonus : 0;
  const effectiveAnnualRate = baseRate + seniorBonus;

  const tenureMonths = Math.max(1, input.tenureMonths);
  const lumpsumAmount = input.initialLumpsum ?? 100000;

  // FD is traditionally a single lumpsum deposit at month 0.
  // If recurring monthlyDeposit is also provided (e.g. In unified comparison mode),
  // Every deposit is booked as its own sub-FD.
  const schedule = buildDepositSchedule({
    initialLumpsum: lumpsumAmount,
    monthlyDeposit: input.monthlyDeposit ?? 0,
    tenureMonths,
    stepUpPercentage: input.stepUpPercentage ?? 0,
  });

  return runBankModel({
    instrumentId: "fd",
    label: rule?.label ?? "Fixed Deposit (FD)",
    asOf: input.asOfDate ?? defaults.asOf,
    deposits: schedule.deposits,
    annualRatePct: effectiveAnnualRate,
    creditEveryMonths: rule?.creditEveryMonths ?? 3,
    isTaxExempt: false,
    taxRules,
    investorSlabRate: input.investorTaxSlabRate ?? 0.3,
    annualInflationPct: input.annualInflationRate ?? defaults.inflation,
    rejectedDeposits: schedule.rejectedDeposits,
    warnings: [],
    payoutMode: input.payoutMode ?? "cumulative",
  });
}
