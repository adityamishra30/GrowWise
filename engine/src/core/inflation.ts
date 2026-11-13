export interface InflationDiscountOptions {
  nominalValue: number;
  annualInflationRatePct: number;
  tenureMonths: number;
}

/**
 * Calculates the inflation-adjusted real purchasing power of a future nominal amount.
 *
 * Real Value = Post-Tax Value / (1 + inflation)^years
 *
 * @param options Nominal value and inflation configuration
 * @returns Real value expressed in today's purchasing power
 */
export function calculateRealValue(options: InflationDiscountOptions): number {
  const { nominalValue, annualInflationRatePct, tenureMonths } = options;
  const years = tenureMonths / 12;
  const inflationDecimal = annualInflationRatePct / 100;
  return nominalValue / Math.pow(1 + inflationDecimal, years);
}
