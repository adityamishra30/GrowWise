import { describe, expect, it } from "vitest";
import {
  calculateMonthlyXIRR,
  EngineInputError,
  fd,
  formatCompactINR,
  formatIndianGrouping,
  formatINR,
  lumpsum,
  rd,
  sip,
} from "../src/index.js";

/**
 * Regression tests for defects found during the engine audit.
 * Each block documents the wrong behaviour it locks out.
 */

describe("Equity holding period boundary (Section 2(42A))", () => {
  // Short-term means "not more than" 12 months, so exactly 12 months is STCG.
  // The engine previously classified 12 months as LTCG, where the gain fell
  // under the 1.25 L exemption and the reported tax was zero.
  const atThreshold = lumpsum({
    initialLumpsum: 1000000,
    tenureMonths: 12,
    annualRate: 12,
    expenseRatio: 0,
  });

  it("taxes a holding of exactly 12 months as short-term", () => {
    const { headlineValue, postTaxValue, taxImpact } = atThreshold.summary;
    const gain = headlineValue - atThreshold.summary.totalInvested;

    // STCG at 20% plus 4% cess, with no exemption available.
    const expectedTax = gain * 0.2 * 1.04;

    expect(taxImpact).toBeCloseTo(expectedTax, 2);
    expect(taxImpact).toBeGreaterThan(0);
    expect(postTaxValue).toBeCloseTo(headlineValue - expectedTax, 2);
  });

  it("keeps tax monotonic across the 11, 12 and 13 month boundary", () => {
    const base = { initialLumpsum: 1000000, annualRate: 12, expenseRatio: 0 };
    const shortTerm = lumpsum({ ...base, tenureMonths: 11 }).summary.taxImpact;
    const atBoundary = lumpsum({ ...base, tenureMonths: 12 }).summary.taxImpact;
    const longTerm = lumpsum({ ...base, tenureMonths: 13 }).summary.taxImpact;

    // 11 and 12 months are both STCG, so tax rises with the larger gain.
    expect(atBoundary).toBeGreaterThan(shortTerm);

    // 13 months crosses into LTCG, where the exemption applies and tax drops.
    expect(longTerm).toBeLessThan(atBoundary);

    // The old bug reported zero tax at the boundary.
    expect(atBoundary).not.toBe(0);
  });

  it("applies the LTCG exemption only beyond 12 months", () => {
    const res = lumpsum({
      initialLumpsum: 1000000,
      tenureMonths: 13,
      annualRate: 12,
      expenseRatio: 0,
    });
    // A 13-month gain of roughly 1.31 L is barely above the 1.25 L exemption,
    // so tax is small but non-zero.
    expect(res.summary.taxImpact).toBeGreaterThan(0);
    expect(res.summary.taxImpact).toBeLessThan(5000);
  });
});

describe("Input validation", () => {
  it("rejects a tenure below one month instead of fabricating a result", () => {
    expect(() => fd({ initialLumpsum: 100000, tenureMonths: 0 })).toThrow(EngineInputError);
    expect(() => fd({ initialLumpsum: 100000, tenureMonths: -12 })).toThrow(EngineInputError);
  });

  it("rejects a non-finite tenure", () => {
    expect(() => fd({ initialLumpsum: 100000, tenureMonths: NaN })).toThrow(EngineInputError);
    expect(() => fd({ initialLumpsum: 100000, tenureMonths: Infinity })).toThrow(EngineInputError);
  });

  it("rejects a non-finite rate rather than returning NaN", () => {
    expect(() => sip({ monthlyDeposit: 10000, tenureMonths: 12, annualRate: NaN })).toThrow(
      EngineInputError
    );
  });

  it("rejects a slab rate passed as a percentage instead of a fraction", () => {
    // 30 instead of 0.30 previously produced a negative post-tax corpus.
    expect(() => fd({ initialLumpsum: 100000, tenureMonths: 12, investorTaxSlabRate: 30 })).toThrow(
      EngineInputError
    );
  });

  it("rejects negative deposit amounts", () => {
    expect(() => rd({ monthlyDeposit: -5000, tenureMonths: 12 })).toThrow(EngineInputError);
  });

  it("names the offending field on the error", () => {
    let caught: unknown;
    try {
      fd({ initialLumpsum: 100000, tenureMonths: 0 });
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(EngineInputError);
    expect((caught as EngineInputError).field).toBe("tenureMonths");
  });

  it("still accepts a legitimate one-month tenure and a zero rate", () => {
    const res = fd({ initialLumpsum: 100000, tenureMonths: 1, annualRate: 0 });
    expect(res.summary.headlineValue).toBeCloseTo(100000, 6);
  });

  it("accepts negative inflation, which is deflation", () => {
    const res = fd({ initialLumpsum: 100000, tenureMonths: 12, annualInflationRate: -2 });
    expect(Number.isFinite(res.summary.realValue)).toBe(true);
    expect(res.summary.realValue).toBeGreaterThan(res.summary.postTaxValue);
  });
});

describe("FD payout mode with recurring deposits", () => {
  const res = fd({
    initialLumpsum: 100000,
    monthlyDeposit: 10000,
    tenureMonths: 12,
    annualRate: 7.2,
    investorTaxSlabRate: 0.3,
    payoutMode: "monthly_payout",
  });

  it("counts every deposit, not just the one at month 0", () => {
    // 1,00,000 lumpsum plus twelve monthly deposits of 10,000.
    expect(res.summary.totalInvested).toBe(220000);
  });

  it("reports one consistent invested figure across summary and series", () => {
    const finalPoint = res.series[res.series.length - 1];
    expect(finalPoint.invested).toBe(res.summary.totalInvested);
  });

  it("grows the invested base month by month", () => {
    // The lumpsum and the first monthly deposit are both booked at month 0.
    expect(res.series[0].invested).toBe(110000);
    expect(res.series[6].invested).toBe(170000);
    expect(res.series[12].invested).toBe(220000);

    // Previously the invested figure was flat for the whole series.
    const distinct = new Set(res.series.map((p) => p.invested));
    expect(distinct.size).toBe(res.series.length - 1);
  });

  it("earns interest on the later deposits too", () => {
    const lumpsumOnly = fd({
      initialLumpsum: 100000,
      tenureMonths: 12,
      annualRate: 7.2,
      investorTaxSlabRate: 0.3,
      payoutMode: "monthly_payout",
    });
    const interestWithRecurring = res.summary.headlineValue - res.summary.totalInvested;
    const interestLumpsumOnly =
      lumpsumOnly.summary.headlineValue - lumpsumOnly.summary.totalInvested;

    expect(interestWithRecurring).toBeGreaterThan(interestLumpsumOnly);
  });

  it("reports a plausible return rather than a catastrophic loss", () => {
    // The old bug compared interest on one deposit against all twelve deposits
    // and reported headlineXirr of -58.8% on a perfectly ordinary FD.
    expect(res.summary.headlineProfit).toBeGreaterThan(0);
    expect(res.summary.headlineXirr).toBeGreaterThan(0);
    expect(res.summary.postTaxXirr).toBeGreaterThan(0);
    expect(res.summary.postTaxXirr).toBeLessThan(res.summary.headlineXirr);

    // Payouts sit as idle cash, so a 7.2% FD taxed at 30% loses to 6% inflation.
    // That is a real economic result, but the shortfall is small.
    expect(res.summary.realProfit).toBeLessThan(0);
    expect(Math.abs(res.summary.realProfit)).toBeLessThan(0.05 * res.summary.totalInvested);
  });

  it("pays a fixed amount each month when there is only a lumpsum", () => {
    const res2 = fd({
      initialLumpsum: 100000,
      tenureMonths: 12,
      annualRate: 7.2,
      investorTaxSlabRate: 0,
      payoutMode: "monthly_payout",
    });
    // 1,00,000 at 7.2% per annum pays 600 a month.
    expect(res2.payoutDetails?.payoutPerPeriod).toBeCloseTo(600, 6);
    expect(res2.payoutDetails?.totalPayoutsReceived).toBeCloseTo(7200, 6);
    expect(res2.payoutDetails?.principal).toBe(100000);
  });
});

describe("XIRR edge cases", () => {
  it("reports a wiped out corpus as a total loss, not a break-even", () => {
    expect(calculateMonthlyXIRR([100000], 0, 12)).toBe(-1);
    expect(calculateMonthlyXIRR([100000], -5, 12)).toBe(-1);
  });

  it("still returns zero when there were no cash flows at all", () => {
    expect(calculateMonthlyXIRR([0, 0, 0], 0, 3)).toBe(0);
  });
});

describe("Currency formatting", () => {
  it("promotes to the next unit after rounding", () => {
    // Previously "₹100 K", because the unit was chosen before rounding.
    expect(formatCompactINR(99999)).toBe("₹1 L");
    // Previously "₹1000" with no suffix at all.
    expect(formatCompactINR(999.999)).toBe("₹1 K");
    expect(formatCompactINR(9999999.6)).toBe("₹1 Cr");
  });

  it("formats ordinary amounts unchanged", () => {
    expect(formatCompactINR(200000)).toBe("₹2 L");
    expect(formatCompactINR(540000)).toBe("₹5.4 L");
    expect(formatCompactINR(12500000)).toBe("₹1.25 Cr");
    expect(formatCompactINR(50000)).toBe("₹50 K");
    expect(formatCompactINR(0)).toBe("₹0");
  });

  it("does not render a signed zero", () => {
    // Previously "-₹0".
    expect(formatINR(-0.4)).toBe("₹0");
    expect(formatCompactINR(-0.001)).toBe("₹0");
  });

  it("keeps the sign on amounts that survive rounding", () => {
    expect(formatINR(-200000)).toBe("-₹2,00,000");
    expect(formatCompactINR(-540000)).toBe("-₹5.4 L");
  });

  it("preserves a negative sign while grouping digits", () => {
    // Previously "2,00,000", silently flipping the sign.
    expect(formatIndianGrouping("-200000")).toBe("-2,00,000");
    expect(formatIndianGrouping("200000")).toBe("2,00,000");
    expect(formatIndianGrouping("-1234.5")).toBe("-1,234.5");
    expect(formatIndianGrouping("")).toBe("");
  });
});
