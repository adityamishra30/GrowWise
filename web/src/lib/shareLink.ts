import { getDefaultRates } from "@growwise/engine";

export type CompareViewMode = "real" | "taxed" | "nominal";

export const VALID_COMPARE_INSTRUMENTS = ["fd", "rd", "sip", "ppf"] as const;
export type CompareInstrumentId = (typeof VALID_COMPARE_INSTRUMENTS)[number];

export const DEFAULT_COMPARE_INSTRUMENTS: string[] = ["fd", "rd", "sip", "ppf"];
export const VALID_COMPARE_VIEW_MODES: readonly CompareViewMode[] = ["real", "taxed", "nominal"];

export interface CompareShareState {
  lumpsum: number;
  monthly: number;
  years: number;
  stepUp: number;
  taxSlab: number;
  inflation: number;
  isSenior: boolean;
  selectedInstruments: string[];
  customRates: Record<string, number>;
  expenseRatioPct: number;
  viewMode: CompareViewMode;
}

export interface CompareShareDefaults {
  taxSlab: number;
  inflation: number;
  isSenior: boolean;
}

/**
 * Reads a numeric query parameter, falling back to a default when missing,
 * non-numeric, or out of range.
 */
export function readNumberParam(
  params: URLSearchParams,
  name: string,
  fallback: number,
  min: number,
  max: number
): number {
  const raw = params.get(name);
  if (raw === null || raw.trim() === "") return fallback;

  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return fallback;

  return Math.min(max, Math.max(min, parsed));
}

/**
 * Decodes URL search params into a validated CompareShareState, falling back to
 * saved preferences and engine config defaults for missing or invalid entries.
 */
export function decodeCompareState(
  params: URLSearchParams,
  prefs?: Partial<CompareShareDefaults>
): CompareShareState {
  const defaults = getDefaultRates();
  const defaultTaxSlab = prefs?.taxSlab ?? 0.3;
  const defaultInflation = prefs?.inflation ?? defaults.inflation;
  const defaultSenior = prefs?.isSenior ?? false;

  const rawInstruments = params.get("instruments");
  const parsedInstruments = rawInstruments
    ? rawInstruments
        .split(",")
        .filter((id) => (VALID_COMPARE_INSTRUMENTS as readonly string[]).includes(id))
    : [];
  const selectedInstruments =
    parsedInstruments.length > 0 ? parsedInstruments : [...DEFAULT_COMPARE_INSTRUMENTS];

  const rawView = params.get("view") as CompareViewMode | null;
  const viewMode: CompareViewMode =
    rawView !== null && VALID_COMPARE_VIEW_MODES.includes(rawView) ? rawView : "real";

  const seniorParam = params.get("senior");
  const isSenior = seniorParam !== null ? seniorParam === "true" : defaultSenior;

  return {
    lumpsum: readNumberParam(params, "lumpsum", 0, 0, 1e11),
    monthly: readNumberParam(params, "monthly", 10000, 0, 1e10),
    years: readNumberParam(params, "years", 10, 1, 50),
    stepUp: readNumberParam(params, "stepUp", 10, 0, 100),
    taxSlab: readNumberParam(params, "taxSlab", defaultTaxSlab, 0, 1),
    inflation: readNumberParam(params, "inflation", defaultInflation, -50, 100),
    isSenior,
    selectedInstruments,
    customRates: {
      fd: readNumberParam(params, "rate_fd", defaults.rates.fd, 0, 100),
      rd: readNumberParam(params, "rate_rd", defaults.rates.rd, 0, 100),
      sip: readNumberParam(params, "rate_sip", defaults.rates.sip, 0, 100),
      ppf: readNumberParam(params, "rate_ppf", defaults.rates.ppf, 0, 100),
    },
    expenseRatioPct: readNumberParam(
      params,
      "expenseRatio",
      defaults.expenseRatioDefaults.direct,
      0,
      5
    ),
    viewMode,
  };
}

/**
 * Encodes a CompareShareState into clean URL search parameters, omitting
 * default values to keep share links concise.
 */
export function encodeCompareState(state: CompareShareState): URLSearchParams {
  const defaults = getDefaultRates();
  const params = new URLSearchParams();

  if (state.lumpsum > 0) params.set("lumpsum", state.lumpsum.toString());
  params.set("monthly", state.monthly.toString());
  params.set("years", state.years.toString());
  if (state.stepUp > 0) params.set("stepUp", state.stepUp.toString());
  params.set("taxSlab", state.taxSlab.toString());
  params.set("inflation", state.inflation.toString());
  if (state.isSenior) params.set("senior", "true");
  params.set("instruments", state.selectedInstruments.join(","));

  if (state.customRates.fd !== defaults.rates.fd) {
    params.set("rate_fd", state.customRates.fd.toString());
  }
  if (state.customRates.rd !== defaults.rates.rd) {
    params.set("rate_rd", state.customRates.rd.toString());
  }
  if (state.customRates.sip !== defaults.rates.sip) {
    params.set("rate_sip", state.customRates.sip.toString());
  }
  if (state.customRates.ppf !== defaults.rates.ppf) {
    params.set("rate_ppf", state.customRates.ppf.toString());
  }
  if (state.expenseRatioPct !== defaults.expenseRatioDefaults.direct) {
    params.set("expenseRatio", state.expenseRatioPct.toString());
  }
  if (state.viewMode !== "real") {
    params.set("view", state.viewMode);
  }

  return params;
}
