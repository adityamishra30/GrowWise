export interface StepUpOptions {
  baseMonthlyDeposit: number;
  stepUpPercentage: number;
  stepUpFrequencyMonths: number;
  monthIndex: number; // 1-based index
}

/**
 * Calculates the monthly deposit amount for a specific month under a step-up plan.
 *
 * @param options Step-up parameters
 * @returns Monthly deposit amount for the given month
 */
export function calculateStepUpDeposit(options: StepUpOptions): number {
  // TODO (Phase 1): Implement step-up calculation increasing every N months
  const { baseMonthlyDeposit, stepUpPercentage, stepUpFrequencyMonths, monthIndex } = options;
  const cycles = Math.floor((monthIndex - 1) / stepUpFrequencyMonths);
  return baseMonthlyDeposit * Math.pow(1 + stepUpPercentage / 100, cycles);
}
