export interface ScheduleDepositsOptions {
  initialLumpsum?: number;
  monthlyDeposit?: number;
  tenureMonths: number;
  stepUpPercentage?: number; // annual percentage increment (e.g. 10 for 10%)
  annualDepositCap?: number | null; // e.g. 150000 for PPF
}

export interface DepositSchedule {
  deposits: number[]; // Length tenureMonths (k = 0..N-1)
  rejectedDeposits: number; // Sum of excess deposits rejected by annual caps
  totalRequested: number;
  totalAccepted: number;
}

/**
 * Builds month-by-month deposit schedule for k = 0..N-1.
 * Month 0 deposit = initialLumpsum + first monthly amount.
 * Monthly amount steps up by stepUpPercentage at every 12-month boundary:
 * amount(k) = monthly * (1 + stepUp)^floor(k / 12)
 *
 * If annualDepositCap is provided (e.g. PPF ₹1,50,000), deposits in each 12-month
 * investment year (months 12*y .. 12*y + 11) are capped, and excess is rejected.
 */
export function buildDepositSchedule(options: ScheduleDepositsOptions): DepositSchedule {
  const {
    initialLumpsum = 0,
    monthlyDeposit = 0,
    tenureMonths,
    stepUpPercentage = 0,
    annualDepositCap = null,
  } = options;

  const safeTenure = Math.max(0, Math.floor(tenureMonths || 0));
  const deposits: number[] = new Array(safeTenure).fill(0);
  let totalRequested = 0;
  let totalAccepted = 0;
  let rejectedDeposits = 0;

  const stepUpDecimal = stepUpPercentage / 100;
  const numYears = Math.ceil(safeTenure / 12);

  for (let year = 0; year < numYears; year++) {
    const startMonth = year * 12;
    const endMonth = Math.min(startMonth + 12, safeTenure);
    const yearFactor = Math.pow(1 + stepUpDecimal, year);
    let acceptedInYear = 0;

    for (let k = startMonth; k < endMonth; k++) {
      let requested = monthlyDeposit * yearFactor;
      if (k === 0) {
        requested += initialLumpsum;
      }
      totalRequested += requested;

      if (annualDepositCap !== null) {
        const remainingCap = Math.max(0, annualDepositCap - acceptedInYear);
        const accepted = Math.min(requested, remainingCap);
        const rejected = requested - accepted;
        acceptedInYear += accepted;
        deposits[k] = accepted;
        totalAccepted += accepted;
        rejectedDeposits += rejected;
      } else {
        deposits[k] = requested;
        totalAccepted += requested;
      }
    }
  }

  return {
    deposits,
    rejectedDeposits,
    totalRequested,
    totalAccepted,
  };
}
