import taxRulesData from "./tax-rules.json";
import instrumentRulesData from "./instrument-rules.json";
import defaultRatesData from "./default-rates.json";
import banksData from "./banks.json";
import type {
  BankCategory,
  BankRulesConfig,
  DefaultRatesConfig,
  InstrumentRule,
  TaxRuleVersion,
} from "../types/index.js";

const typedTaxRules = taxRulesData as { versions: TaxRuleVersion[] };
const typedInstrumentRules = instrumentRulesData as { instruments: Record<string, InstrumentRule> };
const typedDefaultRates = defaultRatesData as DefaultRatesConfig;
const typedBanks = banksData as BankRulesConfig;

/**
 * Retrieves the applicable tax rules as of a specific date.
 * Picks the latest version whose effectiveFrom date is on or before the target date.
 */
export function getTaxRules(asOf?: string | Date): TaxRuleVersion {
  const targetDateStr =
    asOf instanceof Date
      ? asOf.toISOString().slice(0, 10)
      : typeof asOf === "string" && asOf.length > 0
        ? asOf.slice(0, 10)
        : new Date().toISOString().slice(0, 10);

  const sorted = [...typedTaxRules.versions].sort((a, b) =>
    b.effectiveFrom.localeCompare(a.effectiveFrom)
  );

  const match = sorted.find((version) => version.effectiveFrom <= targetDateStr);
  return match ?? sorted[sorted.length - 1];
}

export function getAllTaxRuleVersions(): TaxRuleVersion[] {
  return typedTaxRules.versions;
}

export function getInstrumentRule(instrumentId: string): InstrumentRule | undefined {
  return typedInstrumentRules.instruments[instrumentId];
}

export function getAllInstrumentRules(): Record<string, InstrumentRule> {
  return typedInstrumentRules.instruments;
}

export function getDefaultRates(): DefaultRatesConfig {
  return typedDefaultRates;
}

export function getBankCategories(): BankCategory[] {
  return typedBanks.categories;
}

export function getBankCategory(id: string): BankCategory | undefined {
  return typedBanks.categories.find((c) => c.id === id);
}
