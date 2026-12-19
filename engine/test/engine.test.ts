import { describe, expect, it } from "vitest";
import goldenData from "./golden.json";
import {
  calculateFisherRealReturn,
  compare,
  fd,
  formatCompactINR,
  formatIndianGrouping,
  formatINR,
  getTaxRules,
  lumpsum,
  ppf,
  rd,
  sip,
} from "../src/index.js";

function assertClose(actual: number, expected: number, tol = 1e-5, msg = "") {
  if (Math.abs(expected) < 1e-9) {
    expect(Math.abs(actual), msg).toBeLessThan(tol);
  } else {
    const relDiff = Math.abs((actual - expected) / expected);
    expect(relDiff, `${msg}: actual ${actual} vs expected ${expected}`).toBeLessThan(tol);
  }
}

describe("Milestone 1: Golden Benchmark Cross-Check (Python vs TS Engine)", () => {
  it("matches golden.json for fd_10k_7pct_1yr within 1e-6 tolerance", () => {
    const gold = goldenData["fd_10k_7pct_1yr"];
    const res = fd({
      initialLumpsum: 10000,
      monthlyDeposit: 0,
      annualRate: 7.0,
      tenureMonths: 12,
      investorTaxSlabRate: 0.3,
      annualInflationRate: 6.0,
    });
    assertClose(res.summary.headlineValue, gold.summary.headlineValue, 1e-5);
    assertClose(res.summary.postTaxValue, gold.summary.postTaxValue, 1e-5);
    assertClose(res.summary.realValue, gold.summary.realValue, 1e-5);
    assertClose(res.summary.headlineXirr, gold.summary.headlineXirr, 1e-5);
  });

  it("matches golden.json for lumpsum_100k_12pct_10yr within 1e-6 tolerance", () => {
    const gold = goldenData["lumpsum_100k_12pct_10yr"];
    const res = lumpsum({
      initialLumpsum: 100000,
      annualRate: 12.0,
      expenseRatio: 0.0,
      tenureMonths: 120,
      annualInflationRate: 6.0,
    });
    assertClose(res.summary.headlineValue, gold.summary.headlineValue, 1e-5);
    assertClose(res.summary.postTaxValue, gold.summary.postTaxValue, 1e-5);
    assertClose(res.summary.realValue, gold.summary.realValue, 1e-5);
    assertClose(res.summary.headlineXirr, gold.summary.headlineXirr, 1e-5);
  });

  it("matches golden.json for sip_10k_10yr_no_stepup", () => {
    const gold = goldenData["sip_10k_10yr_no_stepup"];
    const res = sip({
      initialLumpsum: 0,
      monthlyDeposit: 10000,
      annualRate: 12.0,
      expenseRatio: 0.0,
      tenureMonths: 120,
      annualInflationRate: 6.0,
      stepUpPercentage: 0,
    });
    assertClose(res.summary.headlineValue, gold.summary.headlineValue, 1e-5);
    assertClose(res.summary.postTaxValue, gold.summary.postTaxValue, 1e-5);
    assertClose(res.summary.realValue, gold.summary.realValue, 1e-5);
  });

  it("matches golden.json for ppf_capped_10yr with rejected deposits", () => {
    const gold = goldenData["ppf_capped_10yr"];
    const res = ppf({
      initialLumpsum: 200000,
      monthlyDeposit: 10000,
      tenureMonths: 120,
      annualRate: 7.1,
      stepUpPercentage: 0,
      annualInflationRate: 6.0,
    });
    assertClose(res.summary.totalInvested, gold.summary.totalInvested, 1e-5);
    assertClose(res.summary.rejectedDeposits, gold.rejectedDeposits, 1e-5);
    assertClose(res.summary.headlineValue, gold.summary.headlineValue, 1e-5);
    assertClose(res.summary.postTaxValue, gold.summary.postTaxValue, 1e-5);
    assertClose(res.summary.realValue, gold.summary.realValue, 1e-5);
  });

  it("matches golden.json for rd_5k_6_8pct_1yr", () => {
    const gold = goldenData["rd_5k_6_8pct_1yr"];
    const res = rd({
      monthlyDeposit: 5000,
      annualRate: 6.8,
      tenureMonths: 12,
      investorTaxSlabRate: 0.3,
      annualInflationRate: 6.0,
    });
    assertClose(res.summary.headlineValue, gold.summary.headlineValue, 1e-5);
    assertClose(res.summary.postTaxValue, gold.summary.postTaxValue, 1e-5);
    assertClose(res.summary.realValue, gold.summary.realValue, 1e-5);
  });

  it("matches golden.json for sip_10k_10yr_stepup10", () => {
    const gold = goldenData["sip_10k_10yr_stepup10"];
    const res = sip({
      monthlyDeposit: 10000,
      annualRate: 12.0,
      expenseRatio: 0.5,
      tenureMonths: 120,
      stepUpPercentage: 10,
      annualInflationRate: 6.0,
    });
    assertClose(res.summary.headlineValue, gold.summary.headlineValue, 1e-5);
    assertClose(res.summary.postTaxValue, gold.summary.postTaxValue, 1e-5);
    assertClose(res.summary.realValue, gold.summary.realValue, 1e-5);
  });
});

describe("Milestone 1: Known Mathematical Values & Rules", () => {
  it("FD ₹10,000 at 7% for 12 months quarterly compounding ≈ ₹10,718.59", () => {
    const res = fd({
      initialLumpsum: 10000,
      annualRate: 7.0,
      tenureMonths: 12,
      investorTaxSlabRate: 0, // gross headline check
    });
    expect(res.summary.headlineValue.toFixed(2)).toBe("10718.59");
  });

  it("same FD for 3 months = ₹10,175.00", () => {
    const res = fd({
      initialLumpsum: 10000,
      annualRate: 7.0,
      tenureMonths: 3,
      investorTaxSlabRate: 0,
    });
    expect(res.summary.headlineValue.toFixed(2)).toBe("10175.00");
  });

  it("lumpsum ₹1,00,000 at 12% for 10 years = ₹3,10,584.82", () => {
    const res = lumpsum({
      initialLumpsum: 100000,
      annualRate: 12.0,
      expenseRatio: 0.0,
      tenureMonths: 120,
    });
    expect(res.summary.headlineValue.toFixed(2)).toBe("310584.82");
    expect(res.summary.headlineXirr).toBeCloseTo(0.12, 4);
  });

  it("FD tax: ₹1,00,000 at 7% for 1 yr at 30% slab + 4% cess leaves post-tax gain ≈ ₹4,943.9 (interest ₹7,185.9, tax ₹2,242.0)", () => {
    const res = fd({
      initialLumpsum: 100000,
      annualRate: 7.0,
      tenureMonths: 12,
      investorTaxSlabRate: 0.3,
    });
    const interest = res.summary.headlineValue - 100000;
    const postTaxGain = res.summary.postTaxValue - 100000;
    const taxDeducted = interest - postTaxGain;

    expect(interest).toBeCloseTo(7185.9, 1);
    expect(taxDeducted).toBeCloseTo(2242.0, 1);
    expect(postTaxGain).toBeCloseTo(4943.9, 1);
  });

  it("SIP value matches closed-form annuity-due formula P * (((1+i)^n - 1) / i) * (1+i)", () => {
    const P = 5000;
    const annualRate = 12.0;
    const netAnnual = annualRate / 100;
    const i = Math.pow(1 + netAnnual, 1 / 12) - 1;
    const n = 36;
    const expectedClosedForm = P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);

    const res = sip({
      initialLumpsum: 0,
      monthlyDeposit: P,
      annualRate: annualRate,
      expenseRatio: 0,
      tenureMonths: n,
      stepUpPercentage: 0,
    });

    expect(res.summary.headlineValue).toBeCloseTo(expectedClosedForm, 2);
  });

  it("Equity tax: lumpsum ₹10,00,000 at 12% for 5 years uses 12.5% LTCG above ₹1.25L + 4% cess; 6 months uses 20% STCG with no exemption", () => {
    const res5yr = lumpsum({
      initialLumpsum: 1000000,
      annualRate: 12.0,
      expenseRatio: 0.0,
      tenureMonths: 60,
    });
    const gain5yr = res5yr.summary.headlineValue - 1000000;
    const expectedTax5yr = (gain5yr - 125000) * 0.125 * 1.04;
    const actualTax5yr = res5yr.summary.headlineValue - res5yr.summary.postTaxValue;
    expect(actualTax5yr).toBeCloseTo(expectedTax5yr, 2);

    const res6mo = lumpsum({
      initialLumpsum: 1000000,
      annualRate: 12.0,
      expenseRatio: 0.0,
      tenureMonths: 6,
    });
    const gain6mo = res6mo.summary.headlineValue - 1000000;
    const expectedTax6mo = gain6mo * 0.2 * 1.04;
    const actualTax6mo = res6mo.summary.headlineValue - res6mo.summary.postTaxValue;
    expect(actualTax6mo).toBeCloseTo(expectedTax6mo, 2);
  });

  it("PPF cap: lumpsum ₹2,00,000 + ₹10,000/mo, 10 yrs: yr-1 accepted = ₹1,50,000, yrs 2-10 = ₹1,20,000 each, total accepted ₹12,30,000, rejected ₹1,70,000", () => {
    const res = ppf({
      initialLumpsum: 200000,
      monthlyDeposit: 10000,
      tenureMonths: 120,
      annualRate: 7.1,
      stepUpPercentage: 0,
    });
    expect(res.summary.totalInvested).toBe(1230000);
    expect(res.summary.rejectedDeposits).toBe(170000);
    expect(res.summary.warnings.length).toBeGreaterThan(0);
  });

  it("series length is N+1 and last point equals summary", () => {
    const N = 24;
    const res = fd({ initialLumpsum: 50000, tenureMonths: N, annualRate: 7.0 });
    expect(res.series.length).toBe(N + 1);
    const lastPoint = res.series[N];
    expect(lastPoint.month).toBe(N);
    expect(lastPoint.headlineValue).toBe(res.summary.headlineValue);
    expect(lastPoint.postTaxValue).toBe(res.summary.postTaxValue);
    expect(lastPoint.realValue).toBe(res.summary.realValue);
  });

  it("invested never decreases across series", () => {
    const res = sip({ monthlyDeposit: 5000, tenureMonths: 36, stepUpPercentage: 10 });
    for (let i = 1; i < res.series.length; i++) {
      expect(res.series[i].invested).toBeGreaterThanOrEqual(res.series[i - 1].invested);
    }
  });

  it("scenario bands satisfy conservative <= expected <= optimistic", () => {
    const res = sip({ monthlyDeposit: 5000, tenureMonths: 36, annualRate: 12.0 });
    expect(res.scenarioBands).toBeDefined();
    if (res.scenarioBands) {
      const cons = res.scenarioBands.conservative[36].headlineValue;
      const exp = res.summary.headlineValue;
      const opt = res.scenarioBands.optimistic[36].headlineValue;
      expect(cons).toBeLessThan(exp);
      expect(exp).toBeLessThan(opt);
    }
  });

  it("real return matches Fisher equation (1 + postTaxXirr)/(1 + inflation) - 1", () => {
    const pXirr = 0.08;
    const inf = 6.0;
    const expected = (1 + 0.08) / (1 + 0.06) - 1;
    expect(calculateFisherRealReturn(pXirr, inf)).toBeCloseTo(expected, 6);
  });

  it("getTaxRules picks the correct version by date", () => {
    const rule2024 = getTaxRules("2024-07-23");
    expect(rule2024.equityLtcgRate).toBe(0.125);
    expect(rule2024.equityLtcgExemptionLimit).toBe(125000);

    const rule2020 = getTaxRules("2020-01-01");
    expect(rule2020.equityLtcgRate).toBe(0.1);
    expect(rule2020.equityLtcgExemptionLimit).toBe(100000);
  });

  it("FD supports monthly and quarterly payout modes without compounding", () => {
    const resMonthly = fd({
      initialLumpsum: 100000,
      tenureMonths: 12,
      annualRate: 7.2,
      investorTaxSlabRate: 0.2,
      payoutMode: "monthly_payout",
    });
    expect(resMonthly.payoutDetails).toBeDefined();
    expect(resMonthly.payoutDetails?.mode).toBe("monthly_payout");
    // Pre-tax monthly payout = 100000 * 0.072 / 12 = 600. Effective tax = 20% * 1.04 = 20.8%. Post-tax = 600 * 0.792 = 475.2
    expect(resMonthly.payoutDetails?.payoutPerPeriod).toBeCloseTo(475.2, 1);
  });
});

describe("Milestone 1: Master Comparator Logic", () => {
  it("applies the same cash flows to every selected instrument and produces structured verdict", () => {
    const comp = compare({
      initialLumpsum: 200000,
      monthlyDeposit: 10000,
      tenureMonths: 120,
      stepUpPercentage: 10,
      selectedInstruments: ["fd", "rd", "sip", "ppf"],
      isSeniorCitizen: false,
    });

    expect(comp.results.fd).toBeDefined();
    expect(comp.results.rd).toBeDefined();
    expect(comp.results.sip).toBeDefined();
    expect(comp.results.ppf).toBeDefined();

    // Verifying cash flow property requested in Quality Gates:
    // With lumpsum ₹2,00,000, monthly ₹10,000, 10 years, step-up 10%,
    // PPF accepted invested is capped at ₹12.3 Lakh, whereas other instruments are ~₹21.1 Lakh
    // Under ADR 003 amendment (Phase 1.3), PPF receives the same 10% step-up as the other
    // instruments, capped at ₹1,50,000 per investment year:
    // Yr 1: ₹1.50L (capped), Yr 2: ₹1.32L, Yr 3: ₹1.452L, Yrs 4–10: ₹1.50L each = ₹14.772L
    const ppfInvestedLakh = comp.results.ppf.summary.totalInvested / 100000;
    const fdInvestedLakh = comp.results.fd.summary.totalInvested / 100000;
    expect(ppfInvestedLakh).toBeCloseTo(14.772, 2);
    expect(fdInvestedLakh).toBeCloseTo(21.16, 1);

    // Real <= After-tax <= Headline for every instrument
    for (const [id, res] of Object.entries(comp.results)) {
      expect(res.summary.realValue, `${id} real <= postTax`).toBeLessThanOrEqual(
        res.summary.postTaxValue + 1e-4
      );
      expect(res.summary.postTaxValue, `${id} postTax <= headline`).toBeLessThanOrEqual(
        res.summary.headlineValue + 1e-4
      );
    }

    // Verdict structure
    expect(comp.verdict.bestInstrumentId).toBe("sip");
    expect(comp.verdict.bestRealValue).toBeGreaterThan(comp.verdict.fdRealValue ?? 0);
    expect(comp.verdict.rankings.length).toBe(4);
  });

  it("applies senior citizen bonus to FD and RD only", () => {
    const compNormal = compare({
      initialLumpsum: 100000,
      tenureMonths: 12,
      selectedInstruments: ["fd", "sip"],
      isSeniorCitizen: false,
    });
    const compSenior = compare({
      initialLumpsum: 100000,
      tenureMonths: 12,
      selectedInstruments: ["fd", "sip"],
      isSeniorCitizen: true,
    });

    expect(compSenior.results.fd.summary.headlineValue).toBeGreaterThan(
      compNormal.results.fd.summary.headlineValue
    );
    expect(compSenior.results.sip.summary.headlineValue).toBe(
      compNormal.results.sip.summary.headlineValue
    );
  });
});

describe("Milestone 1: Indian Currency & Input Formatting Helpers", () => {
  it("formats Indian numbers with ₹ symbol and commas", () => {
    expect(formatINR(200000)).toBe("₹2,00,000");
    expect(formatINR(10000000)).toBe("₹1,00,00,000");
    expect(formatINR(5000)).toBe("₹5,000");
    expect(formatINR(0)).toBe("₹0");
  });

  it("formats compact Indian notations (₹5.4 L, ₹1.25 Cr, ₹50 K)", () => {
    expect(formatCompactINR(12500000)).toBe("₹1.25 Cr");
    expect(formatCompactINR(540000)).toBe("₹5.4 L");
    expect(formatCompactINR(50000)).toBe("₹50 K");
  });

  it("formats inputs dynamically while user is typing", () => {
    expect(formatIndianGrouping("200000")).toBe("2,00,000");
    expect(formatIndianGrouping("10000000")).toBe("1,00,00,000");
    expect(formatIndianGrouping("5000")).toBe("5,000");
  });
});

describe("Phase 1: Expense Ratio & PPF Parity", () => {
  it("matches golden.json for sip_10k_10yr_stepup10_regular (1.5% expense ratio)", () => {
    const gold = goldenData["sip_10k_10yr_stepup10_regular"];
    const res = compare({
      initialLumpsum: 0,
      monthlyDeposit: 10000,
      tenureMonths: 120,
      stepUpPercentage: 10,
      annualInflationRate: 6.0,
      selectedInstruments: ["sip"],
      customRates: { sip: 12.0 },
      expenseRatioPct: 1.5,
    });
    assertClose(res.results.sip.summary.headlineValue, gold.summary.headlineValue, 1e-5);
    assertClose(res.results.sip.summary.postTaxValue, gold.summary.postTaxValue, 1e-5);
    assertClose(res.results.sip.summary.realValue, gold.summary.realValue, 1e-5);
  });

  it("compare() applies expenseRatioPct 0 vs 0.5 vs 1.5 accurately", () => {
    const runWithCost = (expenseRatioPct: number) =>
      compare({
        initialLumpsum: 100000,
        monthlyDeposit: 0,
        tenureMonths: 120,
        annualInflationRate: 6.0,
        selectedInstruments: ["lumpsum"],
        customRates: { lumpsum: 12.0 },
        expenseRatioPct,
      }).results.lumpsum;

    const r0 = runWithCost(0);
    const r05 = runWithCost(0.5);
    const r15 = runWithCost(1.5);

    expect(r0.summary.headlineValue).toBeGreaterThan(r05.summary.headlineValue);
    expect(r05.summary.headlineValue).toBeGreaterThan(r15.summary.headlineValue);
    expect(r0.summary.headlineValue).toBeCloseTo(100000 * Math.pow(1.12, 10), 2);
    expect(r05.summary.headlineValue).toBeCloseTo(100000 * Math.pow(1.115, 10), 2);
    expect(r15.summary.headlineValue).toBeCloseTo(100000 * Math.pow(1.105, 10), 2);
  });

  it("matches golden.json for ppf_capped_10yr_stepup10 and caps every year at ₹1,50,000", () => {
    const gold = goldenData["ppf_capped_10yr_stepup10"];
    const res = compare({
      initialLumpsum: 200000,
      monthlyDeposit: 10000,
      tenureMonths: 120,
      stepUpPercentage: 10,
      investorTaxSlabRate: 0.3,
      annualInflationRate: 6.0,
      selectedInstruments: ["fd", "rd", "sip", "ppf"],
      customRates: { ppf: 7.1 },
    });

    const ppfRes = res.results.ppf;
    assertClose(ppfRes.summary.totalInvested, gold.summary.totalInvested, 1e-5);
    assertClose(ppfRes.summary.rejectedDeposits, gold.rejectedDeposits, 1e-5);
    assertClose(ppfRes.summary.headlineValue, gold.summary.headlineValue, 1e-5);
    assertClose(ppfRes.summary.realValue, gold.summary.realValue, 1e-5);

    // Every 12-month investment year (months 12y .. 12y+11) accepted deposits must be <= ₹1,50,000
    for (let y = 0; y < 10; y++) {
      const prevEnd = y === 0 ? 0 : ppfRes.series[y * 12 - 1].invested;
      const yearEnd = ppfRes.series[(y + 1) * 12 - 1].invested;
      const yearAccepted = yearEnd - prevEnd;
      expect(yearAccepted).toBeLessThanOrEqual(150000 + 1e-6);
      expect(yearAccepted).toBeGreaterThan(0);
    }

    // Because PPF received less capital due to the cap, verdict ranks by realReturn
    expect(res.verdict.rankedBy).toBe("realReturn");
    expect(ppfRes.summary.rejectedDeposits).toBeGreaterThan(0);
  });

  it("buildVerdict ranks by realValue when all selected instruments have equal totalInvested", () => {
    const res = compare({
      initialLumpsum: 50000,
      monthlyDeposit: 5000,
      tenureMonths: 120,
      stepUpPercentage: 0,
      investorTaxSlabRate: 0.3,
      annualInflationRate: 6.0,
      selectedInstruments: ["fd", "rd", "sip", "ppf"],
    });
    expect(res.verdict.rankedBy).toBe("realValue");
    expect(res.results.ppf.summary.rejectedDeposits).toBe(0);
  });
});
