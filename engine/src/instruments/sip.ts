import { getDefaultRates, getInstrumentRule, getTaxRules } from "../config/rules.js";
import { runEquityModel } from "../core/equity-model.js";
import { buildDepositSchedule } from "../core/step-up.js";
import type { CalculationResult, EngineInput } from "../types/index.js";

/**
 * Systematic Investment Plan (SIP) Calculator
 * Compounding monthly with expense ratio deductions, optional step-up, and Section 112A capital gains tax upon redemption.
 */
export function sip(input: EngineInput): CalculationResult {
  const defaults = getDefaultRates();
  const rule = getInstrumentRule("sip");
  const taxRules = getTaxRules(input.asOfDate);

  const annualRate = input.annualRate ?? defaults.rates.sip;
  const expenseRatio = input.expenseRatio ?? defaults.expenseRatioDefaults.direct;
  const tenureMonths = Math.max(1, input.tenureMonths);

  const schedule = buildDepositSchedule({
    initialLumpsum: input.initialLumpsum ?? 0,
    monthlyDeposit: input.monthlyDeposit ?? 10000,
    tenureMonths,
    stepUpPercentage: input.stepUpPercentage ?? 0,
  });

  return runEquityModel({
    instrumentId: "sip",
    label: rule?.label ?? "Mutual Fund SIP",
    asOf: input.asOfDate ?? defaults.asOf,
    deposits: schedule.deposits,
    annualRatePct: annualRate,
    expenseRatioPct: expenseRatio,
    taxRules,
    annualInflationPct: input.annualInflationRate ?? defaults.inflation,
    applyTax: true,
    generateScenarioBands: true,
    scenarioSpread: defaults.equityScenarioSpread,
  });
}
