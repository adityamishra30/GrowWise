import { getDefaultRates, getInstrumentRule, getTaxRules } from "../config/rules.js";
import { runBankModel } from "../core/bank-model.js";
import { buildDepositSchedule } from "../core/step-up.js";
import { validateAmount, validateRatePct, validateTenureMonths } from "../core/validate.js";
import type { CalculationResult, EngineInput } from "../types/index.js";

/**
 * Public Provident Fund (PPF) Calculator
 * Annual compounding with statutory 15-year lock-in and ₹1,50,000 annual deposit ceiling.
 * 100% Tax-Free under Section 10(11) Exempt-Exempt-Exempt (EEE).
 */
export function ppf(input: EngineInput): CalculationResult {
  const defaults = getDefaultRates();
  const rule = getInstrumentRule("ppf");
  const taxRules = getTaxRules(input.asOfDate);

  // PPF rate is the government-notified rate (cannot add senior bonus by law)
  const annualRate = validateRatePct(input.annualRate ?? defaults.rates.ppf, "annualRate");
  const tenureMonths = validateTenureMonths(input.tenureMonths);
  const annualInflationPct = validateRatePct(
    input.annualInflationRate ?? defaults.inflation,
    "annualInflationRate"
  );

  const annualCap = rule?.annualDepositCap ?? 150000;

  const schedule = buildDepositSchedule({
    initialLumpsum: validateAmount(input.initialLumpsum ?? 0, "initialLumpsum"),
    monthlyDeposit: validateAmount(input.monthlyDeposit ?? 12500, "monthlyDeposit"),
    tenureMonths,
    stepUpPercentage: input.stepUpPercentage ?? 0,
    annualDepositCap: annualCap,
  });

  const warnings: string[] = [];
  if (schedule.rejectedDeposits > 0) {
    warnings.push(
      `₹${Math.round(schedule.rejectedDeposits).toLocaleString("en-IN")} was rejected due to the statutory ₹1,50,000 annual deposit ceiling under PPF Scheme rules.`
    );
  }
  if (tenureMonths < 180) {
    warnings.push(
      "PPF has a mandatory 15-year (180 months) statutory lock-in period. Projections below 15 years represent premature theoretical balances."
    );
  }

  return runBankModel({
    instrumentId: "ppf",
    label: rule?.label ?? "Public Provident Fund (PPF)",
    asOf: input.asOfDate ?? defaults.asOf,
    deposits: schedule.deposits,
    annualRatePct: annualRate,
    creditEveryMonths: rule?.creditEveryMonths ?? 12,
    isTaxExempt: true,
    taxRules,
    investorSlabRate: 0, // EEE tax exempt
    annualInflationPct,
    rejectedDeposits: schedule.rejectedDeposits,
    warnings,
    payoutMode: "cumulative",
  });
}
