import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { compare, formatINR, getDefaultRates, solveMonthlyForTarget } from "@growwise/engine";
import { GoalPlanner } from "../pages/GoalPlanner";
import { BeatsInflationStrip } from "../features/compare/BeatsInflationStrip";
import { buildSummaryText } from "../features/compare/buildSummaryText";

describe("Phase 4 UI & helper tests", () => {
  it("GoalPlanner renders all four instruments, equity assumption note, and engine-derived SIP amount", () => {
    const defaults = getDefaultRates();
    const expectedSip = solveMonthlyForTarget({
      instrumentId: "sip",
      targetAmount: 5_000_000,
      tenureMonths: 120,
      initialLumpsum: 200_000,
      targetBasis: "real",
      stepUpPercentage: 0,
      annualInflationRate: defaults.inflation,
      investorTaxSlabRate: 0.3,
      expenseRatio: defaults.expenseRatioDefaults.direct,
    });

    render(
      <MemoryRouter>
        <GoalPlanner />
      </MemoryRouter>
    );

    expect(screen.getByText("Goal Planner")).toBeVisible();
    expect(screen.getByText("Recurring Deposit (RD)")).toBeVisible();
    expect(screen.getByText("Fixed Deposit (FD)")).toBeVisible();
    expect(screen.getByText("Mutual Fund SIP")).toBeVisible();
    expect(screen.getByText("Public Provident Fund (PPF)")).toBeVisible();
    expect(screen.getByText(/Equity returns are assumptions/i)).toBeVisible();
    expect(
      screen.getByText(formatINR(Math.ceil(expectedSip.monthlyDeposit ?? 0)))
    ).toBeVisible();
    // Default House ₹50L real in 10 years is unreachable under PPF's ₹1.5L/yr cap
    expect(screen.getByText("Target unreachable")).toBeVisible();
  });

  it("BeatsInflationStrip shows explicit text labels alongside icons", () => {
    const res = compare({
      initialLumpsum: 0,
      monthlyDeposit: 10_000,
      tenureMonths: 120,
      investorTaxSlabRate: 0.3,
      annualInflationRate: 6,
      selectedInstruments: ["fd", "sip"],
    });

    render(
      <BeatsInflationStrip selectedInstruments={["fd", "sip"]} results={res.results} />
    );

    expect(screen.getByText("Beats inflation")).toBeVisible();
    expect(screen.getByText("Loses purchasing power")).toBeVisible();
  });

  it("buildSummaryText includes inputs, real values, assumptions, disclaimer, and share link", () => {
    const defaults = getDefaultRates();
    const res = compare({
      initialLumpsum: 0,
      monthlyDeposit: 10_000,
      tenureMonths: 120,
      investorTaxSlabRate: 0.3,
      annualInflationRate: 6,
      selectedInstruments: ["fd", "sip"],
    });

    const summary = buildSummaryText({
      lumpsum: 0,
      monthly: 10_000,
      years: 10,
      stepUp: 0,
      taxSlab: 0.3,
      inflation: 6,
      isSenior: false,
      selectedInstruments: ["fd", "sip"],
      customRates: { ...defaults.rates },
      expenseRatioPct: defaults.expenseRatioDefaults.direct,
      defaults,
      calculationResult: res,
      shareUrl: "https://growwise.in/compare?monthly=10000",
    });

    expect(summary).toContain("Inputs:");
    expect(summary).toContain("FD:");
    expect(summary).toContain("SIP:");
    expect(summary).toContain("Assumptions:");
    expect(summary).toContain("Disclaimer:");
    expect(summary).toContain("https://growwise.in/compare?monthly=10000");
  });
});
