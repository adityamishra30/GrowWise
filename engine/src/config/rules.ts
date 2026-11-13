import taxRulesData from "./tax-rules.json";
import instrumentRulesData from "./instrument-rules.json";
import defaultRatesData from "./default-rates.json";
import type { DefaultRatesConfig, InstrumentRule, TaxRuleVersion } from "../types/config.js";

const typedTaxRules = taxRulesData as { versions: TaxRuleVersion[] };
const typedInstrumentRules = instrumentRulesData as { instruments: InstrumentRule[] };
const typedDefaultRates = defaultRatesData as DefaultRatesConfig;

/**
 * Retrieves the applicable tax rules as of a specific date.
 * Picks the latest version whose effectiveFrom date is on or before the target date.
 * If the target date precedes all versions, falls back to the earliest version available.
 *
 * @param asOf Target date string (YYYY-MM-DD) or Date object. Defaults to today.
 */
export function getTaxRules(asOf?: string | Date): TaxRuleVersion {
  const targetDateStr =
    asOf instanceof Date
      ? asOf.toISOString().slice(0, 10)
      : typeof asOf === "string" && asOf.length > 0
        ? asOf.slice(0, 10)
        : new Date().toISOString().slice(0, 10);

  // Sort versions descending by effectiveFrom
  const sorted = [...typedTaxRules.versions].sort((a, b) =>
    b.effectiveFrom.localeCompare(a.effectiveFrom)
  );

  // Find the latest version effective on or before target date
  const match = sorted.find((version) => version.effectiveFrom <= targetDateStr);
  if (match) {
    return match;
  }

  // Fallback to earliest recorded version
  return sorted[sorted.length - 1];
}

/**
 * Returns all configured tax rule versions.
 */
export function getAllTaxRuleVersions(): TaxRuleVersion[] {
  return typedTaxRules.versions;
}

/**
 * Retrieves rule definition for a specific investment instrument.
 */
export function getInstrumentRule(instrumentId: string): InstrumentRule | undefined {
  return typedInstrumentRules.instruments.find((inst) => inst.id === instrumentId);
}

/**
 * Returns all configured instrument rules.
 */
export function getAllInstrumentRules(): InstrumentRule[] {
  return typedInstrumentRules.instruments;
}

/**
 * Retrieves current default rates configuration.
 */
export function getDefaultRates(): DefaultRatesConfig {
  return typedDefaultRates;
}
