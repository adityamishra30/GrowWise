// Re-export unified config types from ./index.js to prevent schema drift.
export type {
  BankCategory,
  BankRulesConfig,
  CompoundingFrequency,
  DefaultRatesConfig,
  InstrumentRule,
  RiskLevel,
  TaxRuleVersion,
  TaxTreatmentCategory,
} from "./index.js";
