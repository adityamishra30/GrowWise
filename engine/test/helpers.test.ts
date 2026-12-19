import { describe, expect, it } from "vitest";
import {
  formatPercentage,
  getAllInstrumentRules,
  getAllTaxRuleVersions,
  getBankCategories,
  getBankCategory,
  getTaxRules,
  parseINR,
} from "../src/index.js";
import { calculateEquityTax, calculateFixedIncomeTax } from "../src/tax/calculator.js";

describe("Tax calculator helpers", () => {
  it("calculateFixedIncomeTax computes slab tax + cess and handles zero interest", () => {
    const res = calculateFixedIncomeTax({ interestEarned: 10000, investorSlabRate: 0.3 });
    expect(res.taxPayable).toBeCloseTo(3120, 4);
    expect(res.cessPayable).toBeCloseTo(120, 4);
    expect(res.netPostTaxGain).toBeCloseTo(6880, 4);
    expect(res.effectiveTaxRate).toBeCloseTo(31.2, 4);

    const zero = calculateFixedIncomeTax({ interestEarned: 0, investorSlabRate: 0.3 });
    expect(zero.taxPayable).toBe(0);
    expect(zero.effectiveTaxRate).toBe(0);
  });

  it("calculateEquityTax handles non-positive gain, STCG (<=12m), and LTCG (>12m)", () => {
    const taxRules = getTaxRules("2024-08-01");

    const loss = calculateEquityTax({ gainAmount: -5000, holdingMonths: 24, taxRules });
    expect(loss.taxPayable).toBe(0);
    expect(loss.netPostTaxGain).toBe(-5000);

    // Exactly 12 months is STCG under Section 2(42A)
    const stcg = calculateEquityTax({ gainAmount: 100000, holdingMonths: 12, taxRules });
    expect(stcg.taxPayable).toBeCloseTo(100000 * 0.2 * 1.04, 4);

    // Over 12 months is LTCG with ₹1.25L exemption
    const ltcg = calculateEquityTax({ gainAmount: 225000, holdingMonths: 13, taxRules });
    expect(ltcg.taxPayable).toBeCloseTo(100000 * 0.125 * 1.04, 4);
  });
});

describe("Config getters & format helpers", () => {
  it("returns all tax versions, instrument rules, and bank categories", () => {
    expect(getAllTaxRuleVersions().length).toBeGreaterThanOrEqual(2);
    expect(Object.keys(getAllInstrumentRules())).toContain("fd");
    const cats = getBankCategories();
    expect(cats.length).toBeGreaterThan(0);
    expect(getBankCategory(cats[0].id)?.id).toBe(cats[0].id);
    expect(getBankCategory("non_existent_bank")).toBeUndefined();
  });

  it("formats percentages and parses INR strings safely", () => {
    expect(formatPercentage(7.125, 2)).toBe("7.13%");
    expect(formatPercentage(Number.NaN)).toBe("0%");
    expect(parseINR(2500)).toBe(2500);
    expect(parseINR(Number.NaN)).toBe(0);
    expect(parseINR("")).toBe(0);
    expect(parseINR("₹2,00,000.50")).toBeCloseTo(200000.5, 4);
    expect(parseINR("invalid")).toBe(0);
  });
});
