/**
 * Standard cash flow parameters applied across investment instruments.
 * Ensures fair and equivalent multi-instrument comparison.
 */
export interface CashFlowParams {
  /** Upfront one-time lumpsum investment amount (₹) */
  initialLumpsum?: number;

  /** Recurring monthly investment amount (₹) */
  monthlyDeposit?: number;

  /** Total investment horizon / tenure in months */
  tenureMonths: number;

  /** Annual expected rate of return / interest rate (%) */
  annualRate?: number;

  /** Annual percentage increment in recurring deposit / SIP (%) */
  stepUpPercentage?: number;

  /** Frequency of step-up increment in months (typically 12 months) */
  stepUpFrequencyMonths?: number;

  /** Whether the investor qualifies for senior citizen preferential rates */
  isSeniorCitizen?: boolean;

  /** Annual expected inflation rate (defaults to system default, e.g., 6.0%) */
  annualInflationRate?: number;

  /** Marginal income tax slab applicable to investor (e.g. 0.30 for 30%) */
  investorTaxSlabRate?: number;

  /** Date as of which calculations should be performed (YYYY-MM-DD) */
  asOfDate?: string;
}
