import { getDefaultRates, getInstrumentRule } from "../config/rules.js";
import { validateAmount, validateRatePct, validateSlabRate } from "../core/validate.js";
import type { CalculationResult, EngineInput } from "../types/index.js";
import { fd } from "./fd.js";
import { ppf } from "./ppf.js";
import { rd } from "./rd.js";
import { sip } from "./sip.js";

export type GoalInstrumentId = "fd" | "rd" | "sip" | "ppf";
export type GoalTargetBasis = "real" | "nominal";
export type GoalSolverStatus = "reachable" | "already_met" | "unreachable";
export type GoalUnreachableReason =
  | "zero_tenure"
  | "ppf_cap"
  | "exceeds_max_monthly"
  | "invalid_target";

export interface GoalSolverInput {
  instrumentId: GoalInstrumentId;
  targetAmount: number;
  tenureMonths: number;
  initialLumpsum?: number;
  targetBasis?: GoalTargetBasis;
  annualRate?: number;
  stepUpPercentage?: number;
  isSeniorCitizen?: boolean;
  annualInflationRate?: number;
  investorTaxSlabRate?: number;
  expenseRatio?: number;
  asOfDate?: string;
}

export interface GoalSolverResult {
  instrumentId: GoalInstrumentId;
  status: GoalSolverStatus;
  reason?: GoalUnreachableReason;
  targetAmount: number;
  targetBasis: GoalTargetBasis;
  /** Solved monthly deposit in ₹ (0 when already met, null when unreachable). */
  monthlyDeposit: number | null;
  /** Full engine calculation at the solved (or boundary) monthly deposit. */
  calculation: CalculationResult | null;
  /** Maximum value achievable when unreachable (e.g. under PPF's ₹1.5L/yr cap). */
  maxReachableValue?: number;
  message?: string;
}

const MAX_MONTHLY_DEPOSIT = 1_000_000_000; // ₹100 Cr / month upper bound
const MAX_BISECTION_ITERATIONS = 80;
const VALUE_TOLERANCE = 1e-4;
const MONTHLY_TOLERANCE = 1e-6;

function runInstrument(instrumentId: GoalInstrumentId, input: EngineInput): CalculationResult {
  switch (instrumentId) {
    case "fd":
      return fd(input);
    case "rd":
      return rd(input);
    case "sip":
      return sip(input);
    case "ppf":
      return ppf(input);
  }
}

function getMetric(result: CalculationResult, basis: GoalTargetBasis): number {
  return basis === "real" ? result.summary.realValue : result.summary.postTaxValue;
}

/**
 * Solves for the monthly deposit required to reach `targetAmount` for a given
 * instrument using bisection on the monthly contribution.
 *
 * Works on post-tax value when `targetBasis === "nominal"` ("in future rupees")
 * or inflation-adjusted real value when `targetBasis === "real"` ("in today's money").
 *
 * Never returns NaN; returns an explicit `status: "unreachable"` (with `reason`)
 * when tenure is zero/invalid, target exceeds PPF's statutory ₹1,50,000/yr cap,
 * or the required deposit exceeds practical bounds.
 */
export function solveMonthlyForTarget(input: GoalSolverInput): GoalSolverResult {
  const defaults = getDefaultRates();
  const targetBasis: GoalTargetBasis = input.targetBasis ?? "real";
  const instrumentId = input.instrumentId;

  if (!Number.isFinite(input.targetAmount) || input.targetAmount < 0) {
    return {
      instrumentId,
      status: "unreachable",
      reason: "invalid_target",
      targetAmount: 0,
      targetBasis,
      monthlyDeposit: null,
      calculation: null,
      message: "Target amount must be a finite non-negative rupee amount.",
    };
  }

  const targetAmount = validateAmount(input.targetAmount, "targetAmount");

  if (!Number.isFinite(input.tenureMonths) || input.tenureMonths < 1) {
    return {
      instrumentId,
      status: "unreachable",
      reason: "zero_tenure",
      targetAmount,
      targetBasis,
      monthlyDeposit: null,
      calculation: null,
      message: "Investment horizon must be at least 1 month to solve for a monthly deposit.",
    };
  }

  const tenureMonths = Math.floor(input.tenureMonths);
  const initialLumpsum = validateAmount(input.initialLumpsum ?? 0, "initialLumpsum");
  const stepUpPercentage = Number.isFinite(input.stepUpPercentage)
    ? Math.max(0, input.stepUpPercentage ?? 0)
    : 0;
  const annualInflationRate = validateRatePct(
    input.annualInflationRate ?? defaults.inflation,
    "annualInflationRate"
  );
  const investorTaxSlabRate = validateSlabRate(input.investorTaxSlabRate ?? 0.3);
  const expenseRatio =
    input.expenseRatio !== undefined
      ? validateRatePct(input.expenseRatio, "expenseRatio")
      : defaults.expenseRatioDefaults.direct;

  const evalAt = (monthlyDeposit: number): CalculationResult =>
    runInstrument(instrumentId, {
      initialLumpsum,
      monthlyDeposit,
      tenureMonths,
      annualRate: input.annualRate,
      stepUpPercentage,
      isSeniorCitizen: input.isSeniorCitizen,
      annualInflationRate,
      investorTaxSlabRate,
      expenseRatio,
      asOfDate: input.asOfDate,
    });

  // 1. Check if current savings alone already reach or exceed the target
  const zeroResult = evalAt(0);
  const zeroValue = getMetric(zeroResult, targetBasis);
  if (zeroValue >= targetAmount) {
    return {
      instrumentId,
      status: "already_met",
      targetAmount,
      targetBasis,
      monthlyDeposit: 0,
      calculation: zeroResult,
      message:
        targetAmount === 0
          ? "Target is ₹0; no monthly deposit is required."
          : "Your current savings alone already reach this target.",
    };
  }

  // 2. Establish upper bound, honoring PPF's statutory annual deposit cap
  let low = 0;
  let high: number;
  let highResult: CalculationResult;

  if (instrumentId === "ppf") {
    const ppfRule = getInstrumentRule("ppf");
    const annualCap = ppfRule?.annualDepositCap ?? 150000;
    high = annualCap / 12; // ₹12,500/month max under statutory ₹1.5L/yr cap
    highResult = evalAt(high);
    const maxVal = getMetric(highResult, targetBasis);

    if (maxVal < targetAmount) {
      return {
        instrumentId,
        status: "unreachable",
        reason: "ppf_cap",
        targetAmount,
        targetBasis,
        monthlyDeposit: null,
        calculation: highResult,
        maxReachableValue: maxVal,
        message: `Unreachable under PPF's ₹${annualCap.toLocaleString("en-IN")}/year statutory deposit cap. Maximum achievable is ₹${Math.round(maxVal).toLocaleString("en-IN")}.`,
      };
    }
  } else {
    high = Math.max(1000, targetAmount / tenureMonths);
    highResult = evalAt(high);

    while (getMetric(highResult, targetBasis) < targetAmount && high < MAX_MONTHLY_DEPOSIT) {
      low = high;
      high = Math.min(MAX_MONTHLY_DEPOSIT, high * 2);
      highResult = evalAt(high);
    }

    const maxVal = getMetric(highResult, targetBasis);
    if (maxVal < targetAmount) {
      return {
        instrumentId,
        status: "unreachable",
        reason: "exceeds_max_monthly",
        targetAmount,
        targetBasis,
        monthlyDeposit: null,
        calculation: highResult,
        maxReachableValue: maxVal,
        message: "Target is unreachable within practical monthly deposit limits.",
      };
    }
  }

  // 3. Bisection on monthly deposit
  let bestMonthly = high;
  let bestResult = highResult;

  for (let i = 0; i < MAX_BISECTION_ITERATIONS; i++) {
    if (high - low <= MONTHLY_TOLERANCE) break;
    const mid = (low + high) / 2;
    const midResult = evalAt(mid);
    const midValue = getMetric(midResult, targetBasis);

    if (Math.abs(midValue - targetAmount) <= VALUE_TOLERANCE) {
      bestMonthly = mid;
      bestResult = midResult;
      break;
    }

    if (midValue < targetAmount) {
      low = mid;
    } else {
      high = mid;
      bestMonthly = mid;
      bestResult = midResult;
    }
  }

  // Safety guard against non-finite values
  if (!Number.isFinite(bestMonthly)) {
    return {
      instrumentId,
      status: "unreachable",
      reason: "exceeds_max_monthly",
      targetAmount,
      targetBasis,
      monthlyDeposit: null,
      calculation: null,
      message: "Could not solve for a finite monthly deposit.",
    };
  }

  return {
    instrumentId,
    status: "reachable",
    targetAmount,
    targetBasis,
    monthlyDeposit: bestMonthly,
    calculation: bestResult,
  };
}
