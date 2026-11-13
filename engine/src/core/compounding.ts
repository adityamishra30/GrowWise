import type { CompoundingFrequency } from "../types/config.js";

export interface CompoundingOptions {
  principal: number;
  annualRatePct: number;
  tenureMonths: number;
  frequency: CompoundingFrequency;
}

/**
 * Calculates compound interest maturity value for a lumpsum principal.
 *
 * Formula: A = P * (1 + r/n)^(n*t)
 *
 * @param options Compounding parameters
 * @returns Future compounded value
 */
export function calculateLumpsumCompound(options: CompoundingOptions): number {
  // TODO (Phase 1): Implement precise compounding according to frequency (quarterly for FD, etc.)
  const { principal, annualRatePct, tenureMonths } = options;
  const years = tenureMonths / 12;
  return principal * Math.pow(1 + annualRatePct / 100, years);
}
