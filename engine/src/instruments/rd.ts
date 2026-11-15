import { getDefaultRates, getInstrumentRule, getTaxRules } from "../config/rules.js";
import { runBankModel } from "../core/bank-model.js";
import { buildDepositSchedule } from "../core/step-up.js";
import type { CalculationResult, EngineInput } from "../types/index.js";

/**
 * Recurring Deposit (RD) Calculator
 * Quarterly compounding per Indian banking convention, taxed annually at investor slab rate.
 */
export function rd(input: EngineInput): CalculationResult {
  const defaults = getDefaultRates();
  const rule = getInstrumentRule("rd");
  const taxRules = getTaxRules(input.asOfDate);

  const baseRate = input.annualRate ?? defaults.rates.rd;
  const seniorBonus = input.isSeniorCitizen ? defaults.seniorBonus : 0;
  const effectiveAnnualRate = baseRate + seniorBonus;

  const tenureMonths = Math.max(1, input.tenureMonths);

  const schedule = buildDepositSchedule({
    initialLumpsum: input.initialLumpsum ?? 0,
    monthlyDeposit: input.monthlyDeposit ?? 5000,
    tenureMonths,
    stepUpPercentage: input.stepUpPercentage ?? 0,
  });

  return runBankModel({
    instrumentId: "rd",
    label: rule?.label ?? "Recurring Deposit (RD)",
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
    payoutMode: "cumulative",
  });
}
