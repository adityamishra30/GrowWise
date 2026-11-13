/**
 * Core time-series data point representing investment state at a specific month.
 * Required for plotting multi-instrument comparative trajectories.
 */
export interface MonthlyDataPoint {
  /** 1-based month sequence (Month 1, Month 2, ... Month N) */
  month: number;

  /** Cumulative capital invested up to this month (₹) */
  invested: number;

  /** Pre-tax nominal compounded maturity value (₹) */
  headlineValue: number;

  /** Value after deducting accrued or terminal applicable tax (₹) */
  postTaxValue: number;

  /** Post-tax value adjusted for inflation (in today's purchasing power) (₹) */
  realValue: number;
}

/**
 * High-level summary of an investment projection across its full tenure.
 */
export interface CalculationSummary {
  /** Total principal invested across the tenure (₹) */
  totalInvested: number;

  /** Final nominal pre-tax maturity value (₹) */
  headlineValue: number;

  /** Final post-tax maturity value (₹) */
  postTaxValue: number;

  /** Final real purchasing power value in today's rupee terms (₹) */
  realValue: number;

  /** Total nominal wealth gained (headlineValue - totalInvested) (₹) */
  headlineGain: number;

  /** Wealth gained after tax deductions (postTaxValue - totalInvested) (₹) */
  postTaxGain: number;

  /** Real purchasing power gained after tax and inflation (₹) */
  realGain: number;

  /** Cumulative tax deducted across tenure (₹) */
  totalTaxDeducted: number;

  /** Purchasing power eroded by inflation (postTaxValue - realValue) (₹) */
  inflationLoss: number;

  /** Nominal annualized compounded growth rate (%) */
  effectiveCagr: number;

  /** Real annualized growth rate after tax and inflation (%) */
  realCagr: number;

  /** Total tenure in months */
  tenureMonths: number;
}

/**
 * Standard return structure emitted by every GrowWise calculator.
 */
export interface CalculationResult {
  /** Month-by-month trajectory for graphing and tabular breakdown */
  series: MonthlyDataPoint[];

  /** Aggregated financial metrics */
  summary: CalculationSummary;

  /** Rule version / calculation effective date (YYYY-MM-DD) */
  asOf: string;

  /** Unique identifier of the instrument (fd, rd, sip, lumpsum, ppf) */
  instrumentId: string;

  /** Informational notes or regulatory caveats associated with the calculation */
  notes: string[];
}
