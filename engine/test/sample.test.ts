import { describe, it, expect } from "vitest";
import {
  formatINR,
  formatCompactINR,
  getTaxRules,
  getInstrumentRule,
  getDefaultRates,
} from "../src/index.js";

describe("GrowWise Engine - Foundation & Formatting Suite", () => {
  it("formats Indian Rupee currency with standard comma grouping (₹2,00,000)", () => {
    expect(formatINR(200000)).toBe("₹2,00,000");
    expect(formatINR(10000000)).toBe("₹1,00,00,000");
    expect(formatINR(5000)).toBe("₹5,000");
    expect(formatINR(0)).toBe("₹0");
  });

  it("formats compact Indian notations (₹5.4 L, ₹1.25 Cr, ₹50 K)", () => {
    expect(formatCompactINR(12500000)).toBe("₹1.25 Cr");
    expect(formatCompactINR(540000)).toBe("₹5.4 L");
    expect(formatCompactINR(50000)).toBe("₹50 K");
    expect(formatCompactINR(800)).toBe("₹800");
  });

  it("selects correct versioned tax rules as of date", () => {
    // Post Finance Act 2024 (effective 2024-07-23)
    const post2024Rules = getTaxRules("2024-08-01");
    expect(post2024Rules.versionId).toBe("v2024_07");
    expect(post2024Rules.equityLtcgRate).toBe(0.125);
    expect(post2024Rules.equityLtcgExemptionLimit).toBe(125000);
    expect(post2024Rules.equityStcgRate).toBe(0.2);
    expect(post2024Rules.cessRate).toBe(0.04);

    // Pre Finance Act 2024 (e.g. 2022)
    const pre2024Rules = getTaxRules("2022-05-15");
    expect(pre2024Rules.versionId).toBe("v2018_04");
    expect(pre2024Rules.equityLtcgRate).toBe(0.1);
    expect(pre2024Rules.equityLtcgExemptionLimit).toBe(100000);
    expect(pre2024Rules.equityStcgRate).toBe(0.15);
  });

  it("loads configured instrument rules correctly", () => {
    const fdRule = getInstrumentRule("fd");
    expect(fdRule).toBeDefined();
    expect(fdRule?.compoundingFrequency).toBe("quarterly");
    expect(fdRule?.taxTreatment).toBe("slab_rate");

    const ppfRule = getInstrumentRule("ppf");
    expect(ppfRule).toBeDefined();
    expect(ppfRule?.annualDepositCap).toBe(150000);
    expect(ppfRule?.compoundingFrequency).toBe("yearly");
    expect(ppfRule?.taxTreatment).toBe("exempt");
  });

  it("loads default illustrative rates with notes and senior citizen bonus", () => {
    const defaults = getDefaultRates();
    expect(defaults.rates.fd).toBe(7.1);
    expect(defaults.rates.ppf).toBe(7.1);
    expect(defaults.seniorCitizenBonus).toBe(0.5);
    expect(defaults.defaultInflation).toBe(6.0);
    expect(defaults.rateNotes).toContain("illustrative");
    expect(defaults.rateNotes).toContain("PPF");
  });
});
