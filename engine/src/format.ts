export interface FormatINROptions {
  /** Include paisa decimals (.00). Defaults to false */
  showPaisa?: boolean;
  /** Explicitly prefix positive numbers with a '+' sign. Defaults to false */
  sign?: boolean;
}

export interface FormatCompactOptions {
  /** Maximum decimal digits for compact notation. Defaults to 2 */
  decimals?: number;
}

/**
 * Formats a numeric value into the Indian Lakhs/Crores currency format (₹2,00,000).
 * Uses standard 'en-IN' locale formatting with currency symbol.
 *
 * @param amount Number to format
 * @param options Configuration options
 * @returns Formatted Indian Rupee string, e.g. "₹2,00,000"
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
  const prefix = isNegative ? "-" : sign && amount > 0 ? "+" : "";

  // en-IN Intl typically outputs "₹2,00,000" or "₹ 2,00,000" depending on environment.
  // Standardize to "₹2,00,000" without space after symbol
  const normalized = formatted.replace(/^₹\s*/, "₹");

  return isNegative ? `-${normalized}` : `${prefix}${normalized}`;
}

/**
 * Formats a numeric value into compact Indian notation (₹5.4 L, ₹1.25 Cr, ₹50 K).
 *
 * @param amount Number to format
 * @param options Configuration options (decimals, etc.)
 * @returns Compact formatted Indian Rupee string, e.g. "₹1.25 Cr", "₹5.4 L"
 */
export function formatCompactINR(amount: number, options: FormatCompactOptions = {}): string {
  if (!Number.isFinite(amount)) return "₹0";

  const { decimals = 2 } = options;
  const isNegative = amount < 0;
  const absAmount = Math.abs(amount);

  let formattedValue: string;
  let suffix: string;

  if (absAmount >= 10000000) {
    // 1 Crore = 10,000,000
    const crores = absAmount / 10000000;
    formattedValue = trimTrailingZeros(crores.toFixed(decimals));
    suffix = " Cr";
  } else if (absAmount >= 100000) {
    // 1 Lakh = 100,000
    const lakhs = absAmount / 100000;
    formattedValue = trimTrailingZeros(lakhs.toFixed(decimals));
    suffix = " L";
  } else if (absAmount >= 1000) {
    // 1 Thousand = 1,000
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

/**
 * Strips superfluous trailing zeros from decimal representations (e.g. "5.40" -> "5.4", "5.00" -> "5")
 */
function trimTrailingZeros(value: string): string {
  if (!value.includes(".")) return value;
  return value.replace(/\.?0+$/, "");
}

/**
 * Formats a percentage value (e.g. 12 -> "12.0%")
 */
export function formatPercentage(rate: number, decimals: number = 2): string {
  if (!Number.isFinite(rate)) return "0%";
  return `${rate.toFixed(decimals)}%`;
}

/**
 * Parses an INR string back to a numeric float value.
 */
export function parseINR(value: string): number {
  if (!value) return 0;
  const cleaned = value.replace(/[^0-9.-]/g, "");
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}
