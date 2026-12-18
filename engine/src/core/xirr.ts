/**
 * Computes Extended Internal Rate of Return (XIRR) using bisection on monthly IRR.
 *
 * Relationship:
 * FV = sum_{k=0}^{N-1} deposit_k * (1 + x)^(N - k)
 * Annualized return = (1 + x)^12 - 1
 *
 * @param deposits Array of deposits at start of months k = 0..N-1
 * @param terminalValue Portfolio value at month N
 * @param tenureMonths Total duration N
 * @returns Annualized return as a decimal (e.g. 0.12 for 12%)
 */
export function calculateMonthlyXIRR(
  deposits: number[],
  terminalValue: number,
  tenureMonths: number
): number {
  if (tenureMonths <= 0) {
    return 0;
  }

  const totalInvested = deposits.reduce((sum, d) => sum + d, 0);
  if (totalInvested <= 0) {
    return 0;
  }

  // A corpus wiped out entirely is a total loss, i.e. -100%. Reporting 0% here
  // claimed the investor broke even on money they no longer have.
  if (terminalValue <= 0) {
    return -1;
  }

  // Fast path for single lumpsum at month 0
  const nonZeroDeposits = deposits.filter((d) => d > 0);
  if (nonZeroDeposits.length === 1 && deposits[0] > 0) {
    const ratio = terminalValue / deposits[0];
    return Math.pow(ratio, 12 / tenureMonths) - 1;
  }

  // Bisection on monthly rate x
  let low = -0.99;
  let high = 5.0; // monthly 500% corresponds to astronomical return

  const f = (x: number): number => {
    let fv = 0;
    for (let k = 0; k < deposits.length; k++) {
      if (deposits[k] > 0) {
        fv += deposits[k] * Math.pow(1 + x, tenureMonths - k);
      }
    }
    return fv - terminalValue;
  };

  const fLow = f(low);
  const fHigh = f(high);

  if (fLow > 0) {
    return Math.pow(1 + low, 12) - 1;
  }
  if (fHigh < 0) {
    return Math.pow(1 + high, 12) - 1;
  }

  for (let iter = 0; iter < 100; iter++) {
    const mid = (low + high) / 2;
    const fMid = f(mid);

    if (Math.abs(fMid) < 1e-9 || (high - low) < 1e-12) {
      return Math.pow(1 + mid, 12) - 1;
    }

    if (fMid > 0) {
      high = mid;
    } else {
      low = mid;
    }
  }

  const resultMonthly = (low + high) / 2;
  return Math.pow(1 + resultMonthly, 12) - 1;
}
