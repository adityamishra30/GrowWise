import { getDefaultRates, getInstrumentRule, getTaxRules } from "../config/rules.js";
import { runBankModel } from "../core/bank-model.js";
import { runEquityModel } from "../core/equity-model.js";
import { buildDepositSchedule } from "../core/step-up.js";
import {
  validateAmount,
  validateRatePct,
  validateSlabRate,
  validateTenureMonths,
} from "../core/validate.js";
import type {
  CalculationResult,
  CompareInput,
  CompareResult,
  StructuredVerdict,
} from "../types/index.js";

/**
 * Master Comparator Engine
 * Applies identical investor cash flows (lumpsum + stepped-up monthly contributions)
 * across all selected instruments, then constructs an objective structured verdict.
 */
export function compare(input: CompareInput): CompareResult {
  const defaults = getDefaultRates();
  const taxRules = getTaxRules(input.asOfDate);
  const asOf = input.asOfDate ?? defaults.asOf;

  const tenureMonths = validateTenureMonths(input.tenureMonths);
  const inflation = validateRatePct(
    input.annualInflationRate ?? defaults.inflation,
    "annualInflationRate"
  );
  const taxSlab = validateSlabRate(input.investorTaxSlabRate ?? 0.3);
  const isSenior = input.isSeniorCitizen ?? false;
  const seniorBonus = isSenior ? defaults.seniorBonus : 0;

  const initialLumpsum = validateAmount(input.initialLumpsum ?? 0, "initialLumpsum");
  const monthlyDeposit = validateAmount(input.monthlyDeposit ?? 0, "monthlyDeposit");
  const stepUp = input.stepUpPercentage ?? 0;

  // 1. Standard unlimited cash flow schedule (for FD, RD, SIP, Lumpsum)
  const standardSchedule = buildDepositSchedule({
    initialLumpsum,
    monthlyDeposit,
    tenureMonths,
    stepUpPercentage: stepUp,
    annualDepositCap: null,
  });

  // 2. PPF cash flow schedule (statutory cap of ₹1,50,000/yr; PPF does not have a step-up facility)
  const ppfRule = getInstrumentRule("ppf");
  const ppfSchedule = buildDepositSchedule({
    initialLumpsum,
    monthlyDeposit,
    tenureMonths,
    stepUpPercentage: 0,
    annualDepositCap: ppfRule?.annualDepositCap ?? 150000,
  });

  const results: Record<string, CalculationResult> = {};

  for (const id of input.selectedInstruments) {
    const customRate = input.customRates?.[id];

    if (id === "fd") {
      const fdRate = (customRate ?? defaults.rates.fd) + seniorBonus;
      results.fd = runBankModel({
        instrumentId: "fd",
        label: "Fixed Deposit (FD)",
        asOf,
        deposits: standardSchedule.deposits,
        annualRatePct: fdRate,
        creditEveryMonths: 3,
        isTaxExempt: false,
        taxRules,
        investorSlabRate: taxSlab,
        annualInflationPct: inflation,
        rejectedDeposits: standardSchedule.rejectedDeposits,
        warnings: [],
      });
    } else if (id === "rd") {
      const rdRate = (customRate ?? defaults.rates.rd) + seniorBonus;
      results.rd = runBankModel({
        instrumentId: "rd",
        label: "Recurring Deposit (RD)",
        asOf,
        deposits: standardSchedule.deposits,
        annualRatePct: rdRate,
        creditEveryMonths: 3,
        isTaxExempt: false,
        taxRules,
        investorSlabRate: taxSlab,
        annualInflationPct: inflation,
        rejectedDeposits: standardSchedule.rejectedDeposits,
        warnings: [],
      });
    } else if (id === "sip") {
      const sipRate = customRate ?? defaults.rates.sip;
      results.sip = runEquityModel({
        instrumentId: "sip",
        label: "Mutual Fund SIP",
        asOf,
        deposits: standardSchedule.deposits,
        annualRatePct: sipRate,
        expenseRatioPct: defaults.expenseRatioDefaults.direct,
        taxRules,
        annualInflationPct: inflation,
        applyTax: true,
        generateScenarioBands: true,
        scenarioSpread: defaults.equityScenarioSpread,
      });
    } else if (id === "lumpsum") {
      const lumpsumRate = customRate ?? defaults.rates.lumpsum;
      results.lumpsum = runEquityModel({
        instrumentId: "lumpsum",
        label: "Equity Lumpsum",
        asOf,
        deposits: standardSchedule.deposits,
        annualRatePct: lumpsumRate,
        expenseRatioPct: defaults.expenseRatioDefaults.direct,
        taxRules,
        annualInflationPct: inflation,
        applyTax: true,
        generateScenarioBands: true,
        scenarioSpread: defaults.equityScenarioSpread,
      });
    } else if (id === "ppf") {
      const ppfRate = customRate ?? defaults.rates.ppf; // PPF notified rate
      const ppfWarnings: string[] = [];
      if (ppfSchedule.rejectedDeposits > 0) {
        ppfWarnings.push(
          `₹${Math.round(ppfSchedule.rejectedDeposits).toLocaleString("en-IN")} was rejected due to the ₹1,50,000 annual deposit cap.`
        );
      }
      if (tenureMonths < 180) {
        ppfWarnings.push("PPF requires a 15-year statutory lock-in period.");
      }

      results.ppf = runBankModel({
        instrumentId: "ppf",
        label: "Public Provident Fund (PPF)",
        asOf,
        deposits: ppfSchedule.deposits,
        annualRatePct: ppfRate,
        creditEveryMonths: 12,
        isTaxExempt: true,
        taxRules,
        investorSlabRate: 0,
        annualInflationPct: inflation,
        rejectedDeposits: ppfSchedule.rejectedDeposits,
        warnings: ppfWarnings,
      });
    }
  }

  const verdict = buildVerdict(results);

  return {
    asOf,
    inputs: input,
    results,
    verdict,
  };
}

/**
 * Analyzes calculation results and produces a structured verdict object.
 * Returns structured numbers (not subjective advice) so the UI composes illustrative copy.
 */
export function buildVerdict(results: Record<string, CalculationResult>): StructuredVerdict {
  const entries = Object.entries(results);
  if (entries.length === 0) {
    return {
      bestInstrumentId: "",
      bestRealValue: 0,
      fdRealValue: null,
      bestAdvantageOverFd: null,
      bestAdvantagePercent: null,
      instrumentsLosingPurchasingPower: [],
      rankings: [],
    };
  }

  // Sort descending by realValue
  const rankings = entries
    .map(([id, res]) => ({
      instrumentId: id,
      realValue: res.summary.realValue,
      realReturn: res.summary.realReturn,
    }))
    .sort((a, b) => b.realValue - a.realValue);

  const best = rankings[0];
  const fdResult = results.fd;
  const fdRealValue = fdResult ? fdResult.summary.realValue : null;

  let bestAdvantageOverFd: number | null = null;
  let bestAdvantagePercent: number | null = null;

  if (fdRealValue !== null && fdRealValue > 0) {
    bestAdvantageOverFd = best.realValue - fdRealValue;
    bestAdvantagePercent = (bestAdvantageOverFd / fdRealValue) * 100;
  }

  const instrumentsLosingPurchasingPower = rankings
    .filter((r) => r.realReturn < 0)
    .map((r) => r.instrumentId);

  return {
    bestInstrumentId: best.instrumentId,
    bestRealValue: best.realValue,
    fdRealValue,
    bestAdvantageOverFd,
    bestAdvantagePercent,
    instrumentsLosingPurchasingPower,
    rankings,
  };
}
