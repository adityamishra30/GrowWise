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
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);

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
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);

  let formattedValue: string;
  let suffix: string;

  if (absAmount >= 10000000) {
    const crores = absAmount / 10000000;
    formattedValue = trimTrailingZeros(crores.toFixed(decimals));
    suffix = " Cr";
  } else if (absAmount >= 100000) {
    const lakhs = absAmount / 100000;
    formattedValue = trimTrailingZeros(lakhs.toFixed(decimals));
    suffix = " L";
  } else if (absAmount >= 1000) {
    const thousands = absAmount / 1000;
    formattedValue = trimTrailingZeros(thousands.toFixed(decimals));
    suffix = " K";
  } else {
    formattedValue = trimTrailingZeros(absAmount.toFixed(decimals));
    suffix = "";
  }

  const result = `₹${formattedValue}${suffix}`;
  return isNegative ? `-${result}` : result;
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
  const cleanStr = String(val).replace(/[^0-9.]/g, "");
  const parts = cleanStr.split(".");
  let intPart = parts[0];
  const decPart = parts.length > 1 ? "." + parts[1] : "";

  if (intPart.length > 3) {
    const lastThree = intPart.substring(intPart.length - 3);
    const otherNumbers = intPart.substring(0, intPart.length - 3);
    intPart = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + lastThree;
  }
  return intPart + decPart;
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
