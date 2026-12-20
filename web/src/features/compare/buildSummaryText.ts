import { formatCompactINR, formatINR, getInstrumentRule } from "@growwise/engine";
import type { CompareResult, DefaultRatesConfig } from "@growwise/engine";

export interface SummaryTextInput {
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
  defaults: DefaultRatesConfig;
  calculationResult: CompareResult;
  shareUrl: string;
}

/**
 * Formats a concise plain-text summary of the current comparison suitable for
 * pasting into WhatsApp or email. All figures come directly from the engine result.
 */
export function buildSummaryText(input: SummaryTextInput): string {
  const {
    lumpsum,
    monthly,
    years,
    stepUp,
    taxSlab,
    inflation,
    isSenior,
    selectedInstruments,
    customRates,
    expenseRatioPct,
    defaults,
    calculationResult,
    shareUrl,
  } = input;

  const inputParts: string[] = [];
  if (lumpsum > 0) inputParts.push(`${formatINR(lumpsum)} lumpsum`);
  if (monthly > 0) inputParts.push(`${formatINR(monthly)}/mo`);
  inputParts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (stepUp > 0) inputParts.push(`${stepUp}% yearly step-up`);
  inputParts.push(`${Math.round(taxSlab * 100)}% tax slab`);
  inputParts.push(`${inflation}% inflation`);
  if (isSenior) inputParts.push("Senior citizen");

  const resultLines = selectedInstruments
    .map((id) => {
      const res = calculationResult.results[id];
      if (!res) return null;
      const rule = getInstrumentRule(id);
      const label = rule?.shortLabel ?? id.toUpperCase();
      const realVal = formatCompactINR(res.summary.realValue);
      const realRet = res.summary.realReturn;
      const realRetStr = `${realRet >= 0 ? "+" : ""}${(realRet * 100).toFixed(2)}%/yr`;
      const verdict = realRet >= 0 ? "Beats inflation" : "Loses purchasing power";
      return `- ${label}: ${realVal} real (${realRetStr}, ${verdict})`;
    })
    .filter((line): line is string => line !== null);

  const rateParts = selectedInstruments
    .map((id) => {
      if (id === "fd") {
        return `FD ${(customRates.fd + (isSenior ? defaults.seniorBonus : 0)).toFixed(1)}%`;
      }
      if (id === "rd") {
        return `RD ${(customRates.rd + (isSenior ? defaults.seniorBonus : 0)).toFixed(1)}%`;
      }
      if (id === "sip") {
        return `SIP ${customRates.sip.toFixed(1)}% gross (${expenseRatioPct}% cost)`;
      }
      if (id === "ppf") {
        return `PPF ${customRates.ppf.toFixed(1)}% notified`;
      }
      return "";
    })
    .filter(Boolean)
    .join(", ");

  return [
    "GrowWise Investment Comparison (in today's ₹)",
    `Inputs: ${inputParts.join(" | ")}`,
    "",
    "Real value after tax & inflation:",
    ...resultLines,
    "",
    `Assumptions: ${rateParts}; ${Math.round(taxSlab * 100)}% slab + 4% cess (FD/RD); ${inflation}% CPI; rates as of ${defaults.asOf}.`,
    "Disclaimer: Illustrative educational simulation only — not investment advice. Equity returns are assumptions and not guaranteed.",
    `Share link: ${shareUrl}`,
  ].join("\n");
}
