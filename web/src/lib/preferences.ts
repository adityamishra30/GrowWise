import { getDefaultRates } from "@growwise/engine";

export type CurrencyFormatPreference = "compact" | "full";

export interface UserPreferences {
  taxSlab: number;
  isSenior: boolean;
  inflation: number;
  currency: CurrencyFormatPreference;
}

const KEYS = {
  taxSlab: "growwise_default_tax_slab",
  isSenior: "growwise_default_senior",
  inflation: "growwise_default_inflation",
  currency: "growwise_default_currency",
} as const;

/**
 * Reads user-saved simulation defaults from localStorage, falling back to
 * engine defaults whenever a key is unset or invalid.
 */
export function loadUserPreferences(): UserPreferences {
  const defaults = getDefaultRates();
  const fallback: UserPreferences = {
    taxSlab: 0.3,
    isSenior: false,
    inflation: defaults.inflation,
    currency: "compact",
  };

  if (typeof window === "undefined") return fallback;

  try {
    const savedSlab = window.localStorage.getItem(KEYS.taxSlab);
    const parsedSlab = savedSlab !== null ? Number(savedSlab) : NaN;
    const taxSlab =
      Number.isFinite(parsedSlab) && parsedSlab >= 0 && parsedSlab <= 0.5
        ? parsedSlab
        : fallback.taxSlab;

    const isSenior = window.localStorage.getItem(KEYS.isSenior) === "true";

    const savedInflation = window.localStorage.getItem(KEYS.inflation);
    const parsedInflation = savedInflation !== null ? Number(savedInflation) : NaN;
    const inflation =
      Number.isFinite(parsedInflation) && parsedInflation >= 0 && parsedInflation <= 20
        ? parsedInflation
        : fallback.inflation;

    const savedCurrency = window.localStorage.getItem(KEYS.currency);
    const currency: CurrencyFormatPreference = savedCurrency === "full" ? "full" : "compact";

    return { taxSlab, isSenior, inflation, currency };
  } catch {
    return fallback;
  }
}

export function saveUserPreferences(prefs: UserPreferences): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEYS.taxSlab, prefs.taxSlab.toString());
  window.localStorage.setItem(KEYS.isSenior, prefs.isSenior.toString());
  window.localStorage.setItem(KEYS.inflation, prefs.inflation.toString());
  window.localStorage.setItem(KEYS.currency, prefs.currency);
}
