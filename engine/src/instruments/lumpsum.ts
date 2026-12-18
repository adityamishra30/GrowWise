import { getDefaultRates, getInstrumentRule, getTaxRules } from "../config/rules.js";
import { runEquityModel } from "../core/equity-model.js";
import { buildDepositSchedule } from "../core/step-up.js";
import { validateAmount, validateRatePct, validateTenureMonths } from "../core/validate.js";
import type { CalculationResult, EngineInput } from "../types/index.js";

/**
 * Equity Lumpsum Calculator
 * Compounding monthly with terminal Section 112A equity capital gains tax.
 */
export function lumpsum(input: EngineInput): CalculationResult {
  const defaults = getDefaultRates();
  const rule = getInstrumentRule("lumpsum");
  const taxRules = getTaxRules(input.asOfDate);

  const annualRate = validateRatePct(input.annualRate ?? defaults.rates.lumpsum, "annualRate");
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
    initialLumpsum: validateAmount(input.initialLumpsum ?? 100000, "initialLumpsum"),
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
    annualInflationPct,
    applyTax: true,
    generateScenarioBands: true,
    scenarioSpread: defaults.equityScenarioSpread,
  });
}
