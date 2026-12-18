export interface FormatINROptions {
  showPaisa?: boolean;
  sign?: boolean;
}

export interface FormatCompactOptions {
  decimals?: number;
}

/**
 * Formats a numeric value into the Indian Lakhs/Crores currency format (₹2,00,000).
 */
export function formatINR(amount: number, options: FormatINROptions = {}): string {
  if (!Number.isFinite(amount)) return "₹0";

  const { showPaisa = false, sign = false } = options;

  // Round before choosing the sign, otherwise an amount that rounds away to zero
  // still carries its sign and renders as "-₹0".
  const factor = showPaisa ? 100 : 1;
  const absAmount = Math.round(Math.abs(amount) * factor) / factor;
  const isNegative = amount < 0 && absAmount > 0;

  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showPaisa ? 2 : 0,
    maximumFractionDigits: showPaisa ? 2 : 0,
  });

  const formatted = formatter.format(absAmount);
  const normalized = formatted.replace(/^₹\s*/, "₹");
  const prefix = isNegative ? "-" : sign && amount > 0 ? "+" : "";

  return isNegative ? `-${normalized}` : `${prefix}${normalized}`;
}

/**
 * Formats a numeric value into compact Indian notation (₹5.4 L, ₹1.25 Cr, ₹50 K).
 */
export function formatCompactINR(amount: number, options: FormatCompactOptions = {}): string {
  if (!Number.isFinite(amount)) return "₹0";

  const { decimals = 2 } = options;
  const absAmount = Math.abs(amount);

  // The unit must be chosen from the *rounded* figure. Picking it first meant
  // 99,999 rounded up to "₹100 K" instead of promoting to "₹1 L", and 999.999
  // rendered as "₹1000" with no suffix at all.
  let unit = selectCompactUnit(absAmount);
  const roundAtUnit = (u: CompactUnit): number => {
    const step = u.divisor / Math.pow(10, decimals);
    return Math.round(absAmount / step) * step;
  };

  const promoted = selectCompactUnit(roundAtUnit(unit));
  if (promoted.divisor !== unit.divisor) {
    unit = promoted;
  }

  const rounded = roundAtUnit(unit);
  const formattedValue = trimTrailingZeros((rounded / unit.divisor).toFixed(decimals));
  const result = `₹${formattedValue}${unit.suffix}`;

  return amount < 0 && rounded > 0 ? `-${result}` : result;
}

interface CompactUnit {
  divisor: number;
  suffix: string;
}

const COMPACT_UNITS: CompactUnit[] = [
  { divisor: 10000000, suffix: " Cr" },
  { divisor: 100000, suffix: " L" },
  { divisor: 1000, suffix: " K" },
  { divisor: 1, suffix: "" },
];

function selectCompactUnit(absAmount: number): CompactUnit {
  for (const unit of COMPACT_UNITS) {
    if (absAmount >= unit.divisor) return unit;
  }
  return COMPACT_UNITS[COMPACT_UNITS.length - 1];
}

function trimTrailingZeros(value: string): string {
  if (!value.includes(".")) return value;
  return value.replace(/\.?0+$/, "");
}

/**
 * Formats a raw number string into Indian comma grouping while typing in an input.
 * e.g. "200000" -> "2,00,000"
 */
export function formatIndianGrouping(val: string | number): string {
  if (val === "" || val === null || val === undefined) return "";

  // Preserve a leading minus: the character class below strips it, which turned
  // "-200000" into "2,00,000" and flipped the sign of the displayed value.
  const raw = String(val).trim();
  const isNegative = raw.startsWith("-");
  const cleanStr = raw.replace(/[^0-9.]/g, "");
  if (cleanStr === "") return isNegative ? "-" : "";

  const parts = cleanStr.split(".");
  let intPart = parts[0];
  const decPart = parts.length > 1 ? "." + parts[1] : "";

  if (intPart.length > 3) {
    const lastThree = intPart.substring(intPart.length - 3);
    const otherNumbers = intPart.substring(0, intPart.length - 3);
    intPart = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;
  }
  return `${isNegative ? "-" : ""}${intPart}${decPart}`;
}

export function formatPercentage(rate: number, decimals: number = 2): string {
  if (!Number.isFinite(rate)) return "0%";
  return `${rate.toFixed(decimals)}%`;
}

export function parseINR(value: string | number): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (!value) return 0;
  const cleaned = value.replace(/[^0-9.-]/g, "");
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}
