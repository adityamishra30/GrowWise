export type CompoundingFrequency = "monthly" | "quarterly" | "half-yearly" | "yearly";

export type TaxTreatmentCategory = "slab" | "exempt" | "equity_capital_gains";

export type RiskLevel = "very_low" | "low" | "moderate" | "moderately_high" | "high";

export type PayoutMode = "cumulative" | "monthly_payout" | "quarterly_payout";

export interface MonthlyDataPoint {
  month: number; // 0..N
  invested: number; // cumulative nominal invested up to month m
  headlineValue: number; // pre-tax value
  postTaxValue: number; // after-tax value
  realValue: number; // inflation-adjusted real purchasing power
  realInvested: number; // inflation-discounted cumulative investment (today's ₹)
}

export interface CalculationSummary {
  totalInvested: number;
  headlineValue: number;
  headlineProfit: number;
  postTaxValue: number;
  postTaxProfit: number;
  taxImpact: number; // headline - postTax (includes lost compounding)
  realValue: number;
  realInvested: number;
  realProfit: number;
  headlineXirr: number; // e.g. 0.071 for 7.1%
  postTaxXirr: number;
  realReturn: number; // (1 + postTaxXirr)/(1 + inflation) - 1
  rejectedDeposits: number;
  warnings: string[];
}

export interface CalculationResult {
  instrumentId: string;
  label: string;
  asOf: string;
  series: MonthlyDataPoint[];
  summary: CalculationSummary;
  scenarioBands?: {
    conservative: MonthlyDataPoint[];
    optimistic: MonthlyDataPoint[];
  };
  payoutDetails?: {
    mode: PayoutMode;
    payoutPerPeriod: number;
    totalPayoutsReceived: number;
    principal: number;
  };
}

export interface TaxRuleVersion {
  versionId: string;
  effectiveFrom: string;
  description: string;
  cessRate: number; // 0.04
  equityLtcgRate: number; // 0.125
  equityLtcgExemptionLimit: number; // 125000
  equityStcgRate: number; // 0.20
  equityHoldingPeriodMonths: number; // 12
  marginalSlabs: number[]; // [0, 5, 10, 15, 20, 25, 30]
}

export interface InstrumentRule {
  id: string;
  label: string;
  shortLabel: string;
  model: "bank" | "equity";
  creditEveryMonths: number;
  taxRule: TaxTreatmentCategory;
  annualDepositCap: number | null;
  lockInMonths: number;
  lockInText: string;
  riskLevel: RiskLevel;
  badge: string;
  color: string;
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
  seniorBonus: number;
  inflation: number;
  equityScenarioSpread: {
    conservative: number;
    optimistic: number;
  };
  expenseRatioDefaults: {
    direct: number;
    regular: number;
  };
  rateNotes: string;
}

export interface BankCategory {
  id: string;
  name: string;
  fdRate: number;
  rdRate: number;
  seniorBonus: number;
  illustrative: boolean;
  description: string;
}

export interface BankRulesConfig {
  asOf: string;
  categories: BankCategory[];
}

export interface EngineInput {
  initialLumpsum?: number; // Upfront month 0 lumpsum
  monthlyDeposit?: number; // Monthly recurring deposit
  tenureMonths: number; // Total months N
  annualRate?: number; // e.g. 7.1 for 7.1%
  stepUpPercentage?: number; // e.g. 10 for 10% annual step-up
  isSeniorCitizen?: boolean; // Eligible for senior citizen bonus
  annualInflationRate?: number; // e.g. 6.0 for 6%
  investorTaxSlabRate?: number; // e.g. 0.30 for 30% slab
  expenseRatio?: number; // For equity, e.g. 0.5%
  payoutMode?: PayoutMode; // For FD: cumulative | monthly_payout | quarterly_payout
  asOfDate?: string;
}

export interface CompareInput {
  initialLumpsum?: number;
  monthlyDeposit?: number;
  tenureMonths: number;
  stepUpPercentage?: number;
  isSeniorCitizen?: boolean;
  annualInflationRate?: number;
  investorTaxSlabRate?: number;
  selectedInstruments: string[]; // ['fd', 'rd', 'sip', 'ppf']
  customRates?: Record<string, number>; // override rates
  expenseRatioPct?: number; // annual fund cost for equity (defaults to direct config)
  asOfDate?: string;
}

export interface StructuredVerdict {
  rankedBy: "realValue" | "realReturn";
  bestInstrumentId: string;
  bestRealValue: number;
  fdRealValue: number | null;
  bestAdvantageOverFd: number | null; // bestRealValue - fdRealValue
  bestAdvantagePercent: number | null;
  instrumentsLosingPurchasingPower: string[]; // realReturn < 0
  rankings: Array<{
    instrumentId: string;
    realValue: number;
    realReturn: number;
  }>;
}

export interface CompareResult {
  asOf: string;
  inputs: CompareInput;
  results: Record<string, CalculationResult>;
  verdict: StructuredVerdict;
}
