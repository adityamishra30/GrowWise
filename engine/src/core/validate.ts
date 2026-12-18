/**
 * Input validation for the calculation engine.
 *
 * The engine refuses to compute on nonsensical input rather than clamping it.
 * Silently coercing `tenureMonths: 0` into a one-month deposit produced a real
 * rupee figure for a request that had no meaning, so these guards throw instead.
 */

/** Thrown when a caller supplies input the engine cannot meaningfully compute. */
export class EngineInputError extends Error {
  readonly field: string;

  constructor(field: string, message: string) {
    super(message);
    this.name = "EngineInputError";
    this.field = field;
  }
}

/**
 * Validates an investment horizon in months.
 *
 * @param tenureMonths Requested horizon
 * @returns The horizon as a whole number of months
 * @throws {EngineInputError} If not a finite number of at least 1 month
 */
export function validateTenureMonths(tenureMonths: number | undefined): number {
  if (tenureMonths === undefined || !Number.isFinite(tenureMonths)) {
    throw new EngineInputError(
      "tenureMonths",
      `tenureMonths must be a finite number of months, received ${String(tenureMonths)}`
    );
  }
  if (tenureMonths < 1) {
    throw new EngineInputError(
      "tenureMonths",
      `tenureMonths must be at least 1, received ${tenureMonths}`
    );
  }
  return Math.floor(tenureMonths);
}

/**
 * Validates an annual percentage rate (interest, inflation or expense ratio).
 *
 * Negative rates are permitted — deflation and negative real yields are real —
 * but a rate below -100% per annum is not, and non-finite values would silently
 * poison every downstream figure because `Math.max` does not filter NaN.
 *
 * @param value Rate as a percentage, e.g. 7.1 for 7.1%
 * @param field Field name used in the error message
 * @returns The validated rate
 * @throws {EngineInputError} If not finite or at or below -100
 */
export function validateRatePct(value: number, field: string): number {
  if (!Number.isFinite(value)) {
    throw new EngineInputError(
      field,
      `${field} must be a finite percentage, received ${String(value)}`
    );
  }
  if (value <= -100) {
    throw new EngineInputError(
      field,
      `${field} must be greater than -100%, received ${value}`
    );
  }
  return value;
}

/**
 * Validates a marginal income tax slab rate expressed as a decimal fraction.
 *
 * A caller passing `30` instead of `0.30` previously produced an effective rate
 * of 3120% and a negative corpus with no warning, so the decimal form is enforced.
 *
 * @param value Slab rate as a decimal, e.g. 0.30 for the 30% slab
 * @param field Field name used in the error message
 * @returns The validated slab rate
 * @throws {EngineInputError} If not finite or outside the range 0 to 1 inclusive
 */
export function validateSlabRate(value: number, field = "investorTaxSlabRate"): number {
  if (!Number.isFinite(value)) {
    throw new EngineInputError(
      field,
      `${field} must be a finite decimal fraction, received ${String(value)}`
    );
  }
  if (value < 0 || value > 1) {
    throw new EngineInputError(
      field,
      `${field} must be a decimal fraction between 0 and 1 (0.30 for the 30% slab), received ${value}`
    );
  }
  return value;
}

/**
 * Validates a non-negative rupee amount.
 *
 * @param value Amount in rupees
 * @param field Field name used in the error message
 * @returns The validated amount
 * @throws {EngineInputError} If not finite or negative
 */
export function validateAmount(value: number, field: string): number {
  if (!Number.isFinite(value)) {
    throw new EngineInputError(
      field,
      `${field} must be a finite rupee amount, received ${String(value)}`
    );
  }
  if (value < 0) {
    throw new EngineInputError(field, `${field} cannot be negative, received ${value}`);
  }
  return value;
}
