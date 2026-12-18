import type { TaxRuleVersion } from "../types/config.js";

export interface TaxCalculationParams {
  gainAmount: number;
  holdingMonths: number;
  taxRules: TaxRuleVersion;
  investorSlabRate?: number; // e.g. 0.30
}

export interface TaxResult {
  taxPayable: number;
  effectiveTaxRate: number;
  cessPayable: number;
  netPostTaxGain: number;
}

/**
 * Calculates tax on interest earned from fixed income instruments (FD, RD) at investor slab rate + 4% cess.
 *
 * @param params Interest and slab details
 * @returns Computed tax breakdown
 */
export function calculateFixedIncomeTax(params: {
  interestEarned: number;
  investorSlabRate: number;
  cessRate?: number;
}): TaxResult {
  const { interestEarned, investorSlabRate, cessRate = 0.04 } = params;
  // TODO (Phase 1): Full slab breakdown and TDS adjustment
  const baseTax = interestEarned * investorSlabRate;
  const cess = baseTax * cessRate;
  const totalTax = baseTax + cess;
  return {
    taxPayable: totalTax,
    effectiveTaxRate: interestEarned > 0 ? (totalTax / interestEarned) * 100 : 0,
    cessPayable: cess,
    netPostTaxGain: interestEarned - totalTax,
  };
}

/**
 * Calculates capital gains tax on equity investments (SIP, Lumpsum) based on holding period.
 *
 * - Holdings > 12 months: LTCG (12.5% post-July 2024 above ₹1.25L exemption, 10% pre-July 2024 above ₹1L) + 4% cess
 * - Holdings <= 12 months: STCG (20% post-July 2024, 15% pre-July 2024) + 4% cess
 *
 * @param params Gain and holding details
 * @returns Computed capital gains tax breakdown
 */
export function calculateEquityTax(params: TaxCalculationParams): TaxResult {
  const { gainAmount, holdingMonths, taxRules } = params;
  const rulesRecord = taxRules as unknown as Record<string, number>;
  const threshold =
    rulesRecord.equityHoldingPeriodMonths ??
    rulesRecord.equityLongTermThresholdMonths ??
    12;
  // Section 2(42A): short-term is "not more than" the threshold, so a holding of
  // exactly 12 months is STCG. This matches the <= 12 months rule documented above.
  const isLongTerm = holdingMonths > threshold;

  if (gainAmount <= 0) {
    return { taxPayable: 0, effectiveTaxRate: 0, cessPayable: 0, netPostTaxGain: gainAmount };
  }

  if (isLongTerm) {
    const taxableGain = Math.max(0, gainAmount - taxRules.equityLtcgExemptionLimit);
    const baseTax = taxableGain * taxRules.equityLtcgRate;
    const cess = baseTax * taxRules.cessRate;
    const totalTax = baseTax + cess;
    return {
      taxPayable: totalTax,
      effectiveTaxRate: (totalTax / gainAmount) * 100,
      cessPayable: cess,
      netPostTaxGain: gainAmount - totalTax,
    };
  } else {
    const baseTax = gainAmount * taxRules.equityStcgRate;
    const cess = baseTax * taxRules.cessRate;
    const totalTax = baseTax + cess;
    return {
      taxPayable: totalTax,
      effectiveTaxRate: (totalTax / gainAmount) * 100,
      cessPayable: cess,
      netPostTaxGain: gainAmount - totalTax,
    };
  }
}
