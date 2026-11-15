/**
 * Inflation deflator for month m:
 * deflator(m) = (1 + inflation)^(-m / 12)
 */
export function getInflationDeflator(annualInflationPct: number, month: number): number {
  const i = annualInflationPct / 100;
  if (month === 0) return 1;
  return Math.pow(1 + i, -month / 12);
}

/**
 * Calculates inflation-discounted real value of nominal post-tax amount:
 * realValue = postTaxValue * (1 + inflation)^(-month / 12)
 */
export function calculateRealValue(
  nominalValue: number,
  annualInflationPct: number,
  month: number
): number {
  return nominalValue * getInflationDeflator(annualInflationPct, month);
}

/**
 * Calculates inflation-discounted real invested capital:
 * realInvested = sum_{k=0}^{m} deposit_k * (1 + inflation)^(-k / 12)
 */
export function calculateRealInvested(
  deposits: number[],
  annualInflationPct: number,
  upToMonthIndex: number // inclusive
): number {
  const limit = Math.min(upToMonthIndex, deposits.length - 1);
  let total = 0;
  for (let k = 0; k <= limit; k++) {
    total += deposits[k] * getInflationDeflator(annualInflationPct, k);
  }
  return total;
}

/**
 * Computes annualized real rate of return using the Fisher equation:
 * realReturn = (1 + postTaxXirr) / (1 + inflation) - 1
 */
export function calculateFisherRealReturn(
  postTaxXirr: number, // decimal e.g. 0.08
  annualInflationPct: number // e.g. 6.0
): number {
  const inflationDecimal = annualInflationPct / 100;
  return (1 + postTaxXirr) / (1 + inflationDecimal) - 1;
}
