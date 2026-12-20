import { describe, it, expect } from "vitest";
import { fd, ppf, rd, sip, solveMonthlyForTarget } from "../src/index.js";
import type { GoalInstrumentId, GoalTargetBasis } from "../src/index.js";

function runInstrument(
  id: GoalInstrumentId,
  params: {
    initialLumpsum: number;
    monthlyDeposit: number;
    tenureMonths: number;
    stepUpPercentage: number;
    annualInflationRate: number;
    investorTaxSlabRate: number;
  }
) {
  switch (id) {
    case "fd":
      return fd(params);
    case "rd":
      return rd(params);
    case "sip":
      return sip(params);
    case "ppf":
      return ppf(params);
  }
}

describe("solveMonthlyForTarget", () => {
  const instruments: GoalInstrumentId[] = ["fd", "rd", "sip", "ppf"];
  const bases: GoalTargetBasis[] = ["real", "nominal"];

  for (const instrumentId of instruments) {
    for (const targetBasis of bases) {
      it(`round-trips ${instrumentId} (${targetBasis}) within ₹1`, () => {
        const targetAmount = instrumentId === "ppf" ? 1_000_000 : 2_000_000;
        const tenureMonths = 120; // 10 years
        const initialLumpsum = 50_000;
        const stepUpPercentage = 0;
        const annualInflationRate = 6;
        const investorTaxSlabRate = 0.3;

        const solved = solveMonthlyForTarget({
          instrumentId,
          targetAmount,
          tenureMonths,
          initialLumpsum,
          targetBasis,
          stepUpPercentage,
          annualInflationRate,
          investorTaxSlabRate,
        });

        expect(solved.status).toBe("reachable");
        expect(solved.monthlyDeposit).not.toBeNull();
        expect(Number.isFinite(solved.monthlyDeposit)).toBe(true);
        expect(solved.monthlyDeposit!).toBeGreaterThan(0);

        const check = runInstrument(instrumentId, {
          initialLumpsum,
          monthlyDeposit: solved.monthlyDeposit!,
          tenureMonths,
          stepUpPercentage,
          annualInflationRate,
          investorTaxSlabRate,
        });

        const reached =
          targetBasis === "real" ? check.summary.realValue : check.summary.postTaxValue;
        expect(Math.abs(reached - targetAmount)).toBeLessThanOrEqual(1);
      });
    }
  }

  it("round-trips SIP with annual step-up in today's money within ₹1", () => {
    const targetAmount = 3_000_000;
    const params = {
      tenureMonths: 180,
      initialLumpsum: 100_000,
      stepUpPercentage: 10,
      annualInflationRate: 6,
      investorTaxSlabRate: 0.3,
    };

    const solved = solveMonthlyForTarget({
      instrumentId: "sip",
      targetAmount,
      targetBasis: "real",
      ...params,
    });

    expect(solved.status).toBe("reachable");
    expect(solved.monthlyDeposit).not.toBeNull();

    const check = sip({
      ...params,
      monthlyDeposit: solved.monthlyDeposit!,
    });
    expect(Math.abs(check.summary.realValue - targetAmount)).toBeLessThanOrEqual(1);
  });

  it("returns already_met with monthlyDeposit 0 when current savings exceed target", () => {
    const solved = solveMonthlyForTarget({
      instrumentId: "fd",
      targetAmount: 500_000,
      tenureMonths: 60,
      initialLumpsum: 1_000_000,
      targetBasis: "nominal",
      annualInflationRate: 6,
      investorTaxSlabRate: 0.3,
    });

    expect(solved.status).toBe("already_met");
    expect(solved.monthlyDeposit).toBe(0);
    expect(solved.calculation).not.toBeNull();
    expect(solved.calculation!.summary.postTaxValue).toBeGreaterThanOrEqual(500_000);
  });

  it("returns already_met when target is 0", () => {
    const solved = solveMonthlyForTarget({
      instrumentId: "sip",
      targetAmount: 0,
      tenureMonths: 60,
      initialLumpsum: 0,
      targetBasis: "real",
    });

    expect(solved.status).toBe("already_met");
    expect(solved.monthlyDeposit).toBe(0);
  });

  it("returns unreachable (zero_tenure) and never NaN when years/months is zero", () => {
    const solved = solveMonthlyForTarget({
      instrumentId: "sip",
      targetAmount: 1_000_000,
      tenureMonths: 0,
      initialLumpsum: 0,
      targetBasis: "real",
    });

    expect(solved.status).toBe("unreachable");
    expect(solved.reason).toBe("zero_tenure");
    expect(solved.monthlyDeposit).toBeNull();
    expect(solved.calculation).toBeNull();
  });

  it("returns unreachable (ppf_cap) when target exceeds PPF statutory ₹1.5L/yr cap", () => {
    const solved = solveMonthlyForTarget({
      instrumentId: "ppf",
      targetAmount: 5_000_000, // ₹50L in 10 years is impossible under ₹1.5L/yr cap
      tenureMonths: 120,
      initialLumpsum: 0,
      targetBasis: "nominal",
      annualInflationRate: 6,
    });

    expect(solved.status).toBe("unreachable");
    expect(solved.reason).toBe("ppf_cap");
    expect(solved.monthlyDeposit).toBeNull();
    expect(solved.maxReachableValue).toBeDefined();
    expect(Number.isFinite(solved.maxReachableValue)).toBe(true);
    expect(solved.maxReachableValue!).toBeLessThan(5_000_000);
    expect(solved.message).toMatch(/1,50,000/);
  });

  it("returns unreachable (invalid_target) on negative or NaN target", () => {
    const neg = solveMonthlyForTarget({
      instrumentId: "fd",
      targetAmount: -100,
      tenureMonths: 60,
    });
    expect(neg.status).toBe("unreachable");
    expect(neg.reason).toBe("invalid_target");
    expect(neg.monthlyDeposit).toBeNull();

    const nan = solveMonthlyForTarget({
      instrumentId: "fd",
      targetAmount: Number.NaN,
      tenureMonths: 60,
    });
    expect(nan.status).toBe("unreachable");
    expect(nan.reason).toBe("invalid_target");
    expect(nan.monthlyDeposit).toBeNull();
  });
});
