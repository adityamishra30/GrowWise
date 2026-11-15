import { getDefaultRates, getInstrumentRule, getTaxRules } from "../config/rules.js";
import { runEquityModel } from "../core/equity-model.js";
import { buildDepositSchedule } from "../core/step-up.js";
import type { CalculationResult, EngineInput } from "../types/index.js";

/**
 * Equity Lumpsum Calculator
 * Compounding monthly with terminal Section 112A equity capital gains tax.
 */
export function lumpsum(input: EngineInput): CalculationResult {
  const defaults = getDefaultRates();
  const rule = getInstrumentRule("lumpsum");
  const taxRules = getTaxRules(input.asOfDate);

  const annualRate = input.annualRate ?? defaults.rates.lumpsum;
  const expenseRatio = input.expenseRatio ?? defaults.expenseRatioDefaults.direct;
  const tenureMonths = Math.max(1, input.tenureMonths);

  const schedule = buildDepositSchedule({
    initialLumpsum: input.initialLumpsum ?? 100000,
    monthlyDeposit: 0,
    tenureMonths,
  });

  return runEquityModel({
    instrumentId: "lumpsum",
    label: rule?.label ?? "Equity Lumpsum",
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
