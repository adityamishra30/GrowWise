import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { fd, formatINR, lumpsum, ppf, rd, sip } from "@growwise/engine";
import { FdCalculator } from "../pages/calculators/FdCalculator";
import { RdCalculator } from "../pages/calculators/RdCalculator";
import { SipCalculator } from "../pages/calculators/SipCalculator";
import { LumpsumCalculator } from "../pages/calculators/LumpsumCalculator";
import { PpfCalculator } from "../pages/calculators/PpfCalculator";

function renderWithRouter(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

describe("Calculator page render tests (engine-derived values)", () => {
  it("FdCalculator renders the engine headline value", () => {
    const expected = fd({
      initialLumpsum: 100000,
      monthlyDeposit: 0,
      tenureMonths: 60,
      investorTaxSlabRate: 0.3,
    });
    renderWithRouter(<FdCalculator />);
    expect(screen.getByText(formatINR(Math.round(expected.summary.headlineValue)))).toBeVisible();
  });

  it("RdCalculator renders the engine headline value", () => {
    const expected = rd({
      initialLumpsum: 0,
      monthlyDeposit: 5000,
      tenureMonths: 60,
      investorTaxSlabRate: 0.3,
    });
    renderWithRouter(<RdCalculator />);
    expect(screen.getByText(formatINR(Math.round(expected.summary.headlineValue)))).toBeVisible();
  });

  it("SipCalculator renders the engine headline value", () => {
    const expected = sip({
      initialLumpsum: 0,
      monthlyDeposit: 10000,
      tenureMonths: 120,
      stepUpPercentage: 10,
      expenseRatio: 0.5,
      investorTaxSlabRate: 0.3,
    });
    renderWithRouter(<SipCalculator />);
    expect(screen.getByText(formatINR(Math.round(expected.summary.headlineValue)))).toBeVisible();
  });

  it("LumpsumCalculator renders the engine headline value", () => {
    const expected = lumpsum({
      initialLumpsum: 100000,
      monthlyDeposit: 0,
      tenureMonths: 120,
      expenseRatio: 0.5,
      investorTaxSlabRate: 0.3,
    });
    renderWithRouter(<LumpsumCalculator />);
    expect(screen.getByText(formatINR(Math.round(expected.summary.headlineValue)))).toBeVisible();
  });

  it("PpfCalculator renders the engine headline value", () => {
    const expected = ppf({
      initialLumpsum: 0,
      monthlyDeposit: 150000 / 12,
      tenureMonths: 180,
    });
    renderWithRouter(<PpfCalculator />);
    expect(screen.getByText(formatINR(Math.round(expected.summary.headlineValue)))).toBeVisible();
  });
});
