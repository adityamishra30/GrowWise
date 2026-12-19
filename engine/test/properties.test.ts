import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import { fd, ppf, rd, sip } from "../src/index.js";

const lumpsumArb = fc.integer({ min: 0, max: 1_000_000 });
const monthlyArb = fc.integer({ min: 0, max: 50_000 });
const tenureMonthsArb = fc.integer({ min: 1, max: 360 });
const bankRateArb = fc.double({ min: 0, max: 15, noNaN: true, noDefaultInfinity: true });
const equityRateArb = fc.double({ min: 0, max: 25, noNaN: true, noDefaultInfinity: true });
const inflationArb = fc.double({ min: 0, max: 15, noNaN: true, noDefaultInfinity: true });
const slabArb = fc.constantFrom(0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3);
const stepUpArb = fc.integer({ min: 0, max: 20 });
const expenseRatioArb = fc.double({ min: 0, max: 2.5, noNaN: true, noDefaultInfinity: true });

const EPS = 1e-6;

describe("Phase 2.1: Property-Based Invariants (fast-check)", () => {
  it("post-tax value never exceeds headline value (FD, RD, SIP, PPF)", () => {
    fc.assert(
      fc.property(
        lumpsumArb,
        monthlyArb,
        tenureMonthsArb,
        bankRateArb,
        slabArb,
        inflationArb,
        (initialLumpsum, monthlyDeposit, tenureMonths, annualRate, taxSlab, inflation) => {
          const inputs = {
            initialLumpsum,
            monthlyDeposit,
            tenureMonths,
            annualRate,
            investorTaxSlabRate: taxSlab,
            annualInflationRate: inflation,
          };
          for (const res of [fd(inputs), rd(inputs), ppf(inputs), sip(inputs)]) {
            expect(res.summary.postTaxValue).toBeLessThanOrEqual(
              res.summary.headlineValue + EPS
            );
          }
        }
      ),
      { numRuns: 100 }
    );
  }, 20000);

  it("real value never exceeds post-tax value when inflation >= 0", () => {
    fc.assert(
      fc.property(
        lumpsumArb,
        monthlyArb,
        tenureMonthsArb,
        bankRateArb,
        slabArb,
        inflationArb,
        (initialLumpsum, monthlyDeposit, tenureMonths, annualRate, taxSlab, inflation) => {
          const inputs = {
            initialLumpsum,
            monthlyDeposit,
            tenureMonths,
            annualRate,
            investorTaxSlabRate: taxSlab,
            annualInflationRate: inflation,
          };
          for (const res of [fd(inputs), rd(inputs), ppf(inputs), sip(inputs)]) {
            expect(res.summary.realValue).toBeLessThanOrEqual(res.summary.postTaxValue + EPS);
          }
        }
      ),
      { numRuns: 100 }
    );
  }, 20000);

  it("cumulative invested never decreases along the series", () => {
    fc.assert(
      fc.property(
        lumpsumArb,
        monthlyArb,
        tenureMonthsArb,
        stepUpArb,
        (initialLumpsum, monthlyDeposit, tenureMonths, stepUpPercentage) => {
          const inputs = {
            initialLumpsum,
            monthlyDeposit,
            tenureMonths,
            stepUpPercentage,
            annualRate: 7.1,
            investorTaxSlabRate: 0.3,
            annualInflationRate: 6,
          };
          for (const res of [fd(inputs), rd(inputs), ppf(inputs), sip(inputs)]) {
            for (let m = 1; m < res.series.length; m++) {
              expect(res.series[m].invested).toBeGreaterThanOrEqual(
                res.series[m - 1].invested - EPS
              );
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  }, 20000);

  it("series length is N + 1 and its last point equals the summary", () => {
    fc.assert(
      fc.property(
        lumpsumArb,
        monthlyArb,
        tenureMonthsArb,
        bankRateArb,
        slabArb,
        inflationArb,
        (initialLumpsum, monthlyDeposit, tenureMonths, annualRate, taxSlab, inflation) => {
          const inputs = {
            initialLumpsum,
            monthlyDeposit,
            tenureMonths,
            annualRate,
            investorTaxSlabRate: taxSlab,
            annualInflationRate: inflation,
          };
          for (const res of [fd(inputs), rd(inputs), ppf(inputs), sip(inputs)]) {
            expect(res.series).toHaveLength(tenureMonths + 1);
            const last = res.series[tenureMonths];
            expect(last.month).toBe(tenureMonths);
            expect(last.invested).toBeCloseTo(res.summary.totalInvested, 6);
            expect(last.headlineValue).toBeCloseTo(res.summary.headlineValue, 6);
            expect(last.postTaxValue).toBeCloseTo(res.summary.postTaxValue, 6);
            expect(last.realValue).toBeCloseTo(res.summary.realValue, 6);
          }
        }
      ),
      { numRuns: 100 }
    );
  }, 20000);

  it("a higher rate never lowers headline value", () => {
    fc.assert(
      fc.property(
        lumpsumArb,
        monthlyArb,
        tenureMonthsArb,
        bankRateArb,
        fc.double({ min: 0.01, max: 10, noNaN: true, noDefaultInfinity: true }),
        (initialLumpsum, monthlyDeposit, tenureMonths, baseRate, delta) => {
          const low = {
            initialLumpsum,
            monthlyDeposit,
            tenureMonths,
            annualRate: baseRate,
            investorTaxSlabRate: 0.2,
            annualInflationRate: 6,
          };
          const high = { ...low, annualRate: baseRate + delta };
          expect(fd(high).summary.headlineValue).toBeGreaterThanOrEqual(
            fd(low).summary.headlineValue - EPS
          );
          expect(rd(high).summary.headlineValue).toBeGreaterThanOrEqual(
            rd(low).summary.headlineValue - EPS
          );
          expect(ppf(high).summary.headlineValue).toBeGreaterThanOrEqual(
            ppf(low).summary.headlineValue - EPS
          );
          expect(sip(high).summary.headlineValue).toBeGreaterThanOrEqual(
            sip(low).summary.headlineValue - EPS
          );
        }
      ),
      { numRuns: 100 }
    );
  }, 20000);

  it("equity scenario bands satisfy conservative <= expected <= optimistic", () => {
    fc.assert(
      fc.property(
        lumpsumArb,
        monthlyArb,
        tenureMonthsArb,
        equityRateArb,
        expenseRatioArb,
        (initialLumpsum, monthlyDeposit, tenureMonths, annualRate, expenseRatio) => {
          const res = sip({
            initialLumpsum,
            monthlyDeposit,
            tenureMonths,
            annualRate,
            expenseRatio,
            annualInflationRate: 6,
          });
          expect(res.scenarioBands).toBeDefined();
          const cons = res.scenarioBands!.conservative;
          const opt = res.scenarioBands!.optimistic;
          for (let m = 0; m < res.series.length; m++) {
            expect(cons[m].headlineValue).toBeLessThanOrEqual(res.series[m].headlineValue + EPS);
            expect(res.series[m].headlineValue).toBeLessThanOrEqual(opt[m].headlineValue + EPS);
          }
        }
      ),
      { numRuns: 100 }
    );
  }, 20000);

  it("PPF accepted deposits never exceed ₹1,50,000 in any 12-month investment year", () => {
    fc.assert(
      fc.property(
        lumpsumArb,
        monthlyArb,
        fc.integer({ min: 12, max: 360 }),
        stepUpArb,
        (initialLumpsum, monthlyDeposit, tenureMonths, stepUpPercentage) => {
          const res = ppf({
            initialLumpsum,
            monthlyDeposit,
            tenureMonths,
            stepUpPercentage,
            annualRate: 7.1,
            annualInflationRate: 6,
          });
          const fullYears = Math.floor(tenureMonths / 12);
          for (let y = 0; y < fullYears; y++) {
            const prev = y === 0 ? 0 : res.series[y * 12 - 1].invested;
            const end = res.series[(y + 1) * 12 - 1].invested;
            expect(end - prev).toBeLessThanOrEqual(150_000 + EPS);
          }
        }
      ),
      { numRuns: 100 }
    );
  }, 20000);

  it("tax rate 0 means post-tax value equals headline value for FD and RD", () => {
    fc.assert(
      fc.property(
        lumpsumArb,
        monthlyArb,
        tenureMonthsArb,
        bankRateArb,
        inflationArb,
        (initialLumpsum, monthlyDeposit, tenureMonths, annualRate, inflation) => {
          const inputs = {
            initialLumpsum,
            monthlyDeposit,
            tenureMonths,
            annualRate,
            investorTaxSlabRate: 0,
            annualInflationRate: inflation,
          };
          const fdRes = fd(inputs);
          const rdRes = rd(inputs);
          expect(fdRes.summary.postTaxValue).toBeCloseTo(fdRes.summary.headlineValue, 6);
          expect(rdRes.summary.postTaxValue).toBeCloseTo(rdRes.summary.headlineValue, 6);
          expect(fdRes.summary.taxImpact).toBeCloseTo(0, 6);
          expect(rdRes.summary.taxImpact).toBeCloseTo(0, 6);
        }
      ),
      { numRuns: 100 }
    );
  }, 20000);
});
