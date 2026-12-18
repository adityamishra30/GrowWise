import { getDefaultRates, getInstrumentRule, getTaxRules } from "../config/rules.js";
import { runEquityModel } from "../core/equity-model.js";
import { buildDepositSchedule } from "../core/step-up.js";
import { validateAmount, validateRatePct, validateTenureMonths } from "../core/validate.js";
import type { CalculationResult, EngineInput } from "../types/index.js";

/**
 * Systematic Investment Plan (SIP) Calculator
 * Compounding monthly with expense ratio deductions, optional step-up, and Section 112A capital gains tax upon redemption.
 */
export function sip(input: EngineInput): CalculationResult {
  const defaults = getDefaultRates();
  const rule = getInstrumentRule("sip");
  const taxRules = getTaxRules(input.asOfDate);

  const annualRate = validateRatePct(input.annualRate ?? defaults.rates.sip, "annualRate");
  const expenseRatio = validateRatePct(
    input.expenseRatio ?? defaults.expenseRatioDefaults.direct,
    "expenseRatio"
  );
  const tenureMonths = validateTenureMonths(input.tenureMonths);
  const annualInflationPct = validateRatePct(
    input.annualInflationRate ?? defaults.inflation,
    "annualInflationRate"
  );

  const schedule = buildDepositSchedule({
    initialLumpsum: validateAmount(input.initialLumpsum ?? 0, "initialLumpsum"),
    monthlyDeposit: validateAmount(input.monthlyDeposit ?? 10000, "monthlyDeposit"),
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
    annualInflationPct,
    applyTax: true,
    generateScenarioBands: true,
    scenarioSpread: defaults.equityScenarioSpread,
  });
}
