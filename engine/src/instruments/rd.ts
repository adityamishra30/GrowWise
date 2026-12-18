import { getDefaultRates, getInstrumentRule, getTaxRules } from "../config/rules.js";
import { runBankModel } from "../core/bank-model.js";
import { buildDepositSchedule } from "../core/step-up.js";
import {
  validateAmount,
  validateRatePct,
  validateSlabRate,
  validateTenureMonths,
} from "../core/validate.js";
import type { CalculationResult, EngineInput } from "../types/index.js";

/**
 * Recurring Deposit (RD) Calculator
 * Quarterly compounding per Indian banking convention, taxed annually at investor slab rate.
 */
export function rd(input: EngineInput): CalculationResult {
  const defaults = getDefaultRates();
  const rule = getInstrumentRule("rd");
  const taxRules = getTaxRules(input.asOfDate);

  const baseRate = validateRatePct(input.annualRate ?? defaults.rates.rd, "annualRate");
  const seniorBonus = input.isSeniorCitizen ? defaults.seniorBonus : 0;
  const effectiveAnnualRate = baseRate + seniorBonus;

  const tenureMonths = validateTenureMonths(input.tenureMonths);
  const investorSlabRate = validateSlabRate(input.investorTaxSlabRate ?? 0.3);
  const annualInflationPct = validateRatePct(
    input.annualInflationRate ?? defaults.inflation,
    "annualInflationRate"
  );

  const schedule = buildDepositSchedule({
    initialLumpsum: validateAmount(input.initialLumpsum ?? 0, "initialLumpsum"),
    monthlyDeposit: validateAmount(input.monthlyDeposit ?? 5000, "monthlyDeposit"),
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
    investorSlabRate,
    annualInflationPct,
    rejectedDeposits: schedule.rejectedDeposits,
    warnings: [],
    payoutMode: "cumulative",
  });
}
