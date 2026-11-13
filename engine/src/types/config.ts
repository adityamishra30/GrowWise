export interface MarginalSlab {
  min: number;
  max: number | null;
  rate: number; // e.g. 0.05, 0.10, 0.15, 0.20, 0.25, 0.30
}

export interface TaxRuleVersion {
  versionId: string;
  effectiveFrom: string; // YYYY-MM-DD
  description: string;
  cessRate: number; // 0.04 (4% Health & Education Cess)
  equityLtcgRate: number; // 0.10 (pre-2024) or 0.125 (post-2024)
  equityLtcgExemptionLimit: number; // ₹1,00,000 (pre-2024) or ₹1,25,000 (post-2024)
  equityStcgRate: number; // 0.15 (pre-2024) or 0.20 (post-2024)
  equityLongTermThresholdMonths: number; // 12 months
  fdTdsThresholdGeneral: number; // ₹40,000
  fdTdsThresholdSenior: number; // ₹50,000
  marginalSlabs: MarginalSlab[];
}

export type CompoundingFrequency = "monthly" | "quarterly" | "half-yearly" | "yearly";

export type TaxTreatmentCategory =
  | "slab_rate"
  | "exempt" // EEE for PPF
  | "equity_capital_gains";

export type RiskLevel = "very_low" | "low" | "moderate" | "moderately_high" | "high";

export interface InstrumentRule {
  id: string;
  label: string;
  category: "fixed_income" | "equity" | "government";
  compoundingFrequency: CompoundingFrequency;
  taxTreatment: TaxTreatmentCategory;
  annualDepositCap: number | null; // e.g. 150000 for PPF
  minimumTenureMonths: number;
  maximumTenureMonths: number | null;
  lockInMonths: number;
  lockInText: string;
  riskLevel: RiskLevel;
  guaranteedByGovt: boolean;
}

export interface DefaultRatesConfig {
  asOf: string;
  rates: {
    fd: number;
    rd: number;
    sip: number;
    lumpsum: number;
    ppf: number;
  };
  seniorCitizenBonus: number;
  defaultInflation: number;
  rateNotes: string;
}
