import { describe, expect, it } from "vitest";
import { getDefaultRates } from "@growwise/engine";
import { decodeCompareState, encodeCompareState } from "../lib/shareLink";
import type { CompareShareState } from "../lib/shareLink";

describe("shareLink encode/decode", () => {
  it("round-trips a full CompareShareState accurately", () => {
    const state: CompareShareState = {
      lumpsum: 250000,
      monthly: 15000,
      years: 15,
      stepUp: 12,
      taxSlab: 0.2,
      inflation: 5.5,
      isSenior: true,
      selectedInstruments: ["fd", "sip", "ppf"],
      customRates: { fd: 7.5, rd: 6.9, sip: 11.5, ppf: 7.1 },
      expenseRatioPct: 1.5,
      viewMode: "taxed",
    };

    const params = encodeCompareState(state);
    const decoded = decodeCompareState(params);
    expect(decoded).toEqual(state);
  });

  it("falls back to defaults on invalid, NaN, or out-of-range params", () => {
    const defaults = getDefaultRates();
    const params = new URLSearchParams(
      "lumpsum=-500&monthly=abc&years=999&stepUp=-10&taxSlab=5&inflation=NaN&instruments=bogus&view=invalid&expenseRatio=99"
    );
    const decoded = decodeCompareState(params, { taxSlab: 0.15, inflation: 5, isSenior: true });

    expect(decoded.lumpsum).toBe(0);
    expect(decoded.monthly).toBe(10000);
    expect(decoded.years).toBe(50);
    expect(decoded.stepUp).toBe(0);
    expect(decoded.taxSlab).toBe(1);
    expect(decoded.inflation).toBe(5);
    expect(decoded.isSenior).toBe(true);
    expect(decoded.selectedInstruments).toEqual(["fd", "rd", "sip", "ppf"]);
    expect(decoded.viewMode).toBe("real");
    expect(decoded.expenseRatioPct).toBe(5);
    expect(decoded.customRates.fd).toBe(defaults.rates.fd);
  });
});
