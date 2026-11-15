import { describe, expect, it } from "vitest";
import { fd, lumpsum, ppf } from "../src/index.js";

describe("Phase 1 Known-Value Benchmark Test Suite", () => {
  it("FD ₹10,000 at 7%, quarterly compounding, 1 year ≈ ₹10,718.59", () => {
    const res = fd({
      initialLumpsum: 10000,
      annualRate: 7.0,
      tenureMonths: 12,
      investorTaxSlabRate: 0,
    });
    expect(res.summary.headlineValue.toFixed(2)).toBe("10718.59");
  });

  it("Lumpsum ₹1,00,000 at 12% for 10 years ≈ ₹3,10,584.82", () => {
    const res = lumpsum({
      initialLumpsum: 100000,
      annualRate: 12.0,
      expenseRatio: 0,
      tenureMonths: 120,
    });
    expect(res.summary.headlineValue.toFixed(2)).toBe("310584.82");
  });

  it("FD tax: ₹1,00,000 at 7% for 1 year at the 30% slab + 4% cess leaves the post-tax gain at about ₹4,943.9", () => {
    const res = fd({
      initialLumpsum: 100000,
      annualRate: 7.0,
      tenureMonths: 12,
      investorTaxSlabRate: 0.3,
    });
    const postTaxGain = res.summary.postTaxValue - 100000;
    expect(postTaxGain).toBeCloseTo(4943.9, 1);
  });

  it("PPF: annual deposits are capped at ₹1,50,000 and the excess is rejected", () => {
    const res = ppf({
      initialLumpsum: 200000,
      monthlyDeposit: 10000,
      tenureMonths: 120,
      annualRate: 7.1,
    });
    expect(res.summary.rejectedDeposits).toBe(170000);
    expect(res.summary.totalInvested).toBe(1230000);
  });

  it("Real value = post-tax value ÷ (1 + inflation)^years", () => {
    const res = fd({
      initialLumpsum: 100000,
      annualRate: 7.0,
      tenureMonths: 36,
      annualInflationRate: 6.0,
      investorTaxSlabRate: 0.2,
    });
    const expectedReal = res.summary.postTaxValue / Math.pow(1 + 0.06, 3);
    expect(res.summary.realValue).toBeCloseTo(expectedReal, 2);
  });

  it("Equity tax: LTCG 12.5% above ₹1.25 lakh plus cess; STCG 20% for holdings under 12 months", () => {
    const resLtcg = lumpsum({
      initialLumpsum: 1000000,
      annualRate: 12.0,
      expenseRatio: 0,
      tenureMonths: 60,
    });
    const gainLtcg = resLtcg.summary.headlineValue - 1000000;
    const taxLtcg = (gainLtcg - 125000) * 0.125 * 1.04;
    expect(resLtcg.summary.headlineValue - resLtcg.summary.postTaxValue).toBeCloseTo(taxLtcg, 2);

    const resStcg = lumpsum({
      initialLumpsum: 1000000,
      annualRate: 12.0,
      expenseRatio: 0,
      tenureMonths: 6,
    });
    const gainStcg = resStcg.summary.headlineValue - 1000000;
    const taxStcg = gainStcg * 0.20 * 1.04;
    expect(resStcg.summary.headlineValue - resStcg.summary.postTaxValue).toBeCloseTo(taxStcg, 2);
  });
});
