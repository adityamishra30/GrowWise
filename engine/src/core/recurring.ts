import type { CompoundingFrequency } from "../types/config.js";

export interface RecurringOptions {
  monthlyDeposit: number;
  annualRatePct: number;
  tenureMonths: number;
  frequency: CompoundingFrequency;
}

/**
 * Calculates maturity amount for recurring deposits with specified compounding frequency.
 * Note: Indian bank RDs compound quarterly, where each monthly installment earns interest for remaining quarters.
 *
 * @param options Recurring deposit parameters
 * @returns Projected maturity value
 */
export function calculateRecurringDeposit(options: RecurringOptions): number {
  // TODO (Phase 1): Implement quarterly compounding RD formula matching Indian banking standards
  const { monthlyDeposit, tenureMonths } = options;
  return monthlyDeposit * tenureMonths;
}
