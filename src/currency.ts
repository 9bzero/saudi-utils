/**
 * Saudi Riyal (SAR) formatting via `Intl.NumberFormat`.
 * Display formatting only — amounts stay numbers in your code.
 */

export interface FormatSarOptions {
  /** BCP 47 locale. Default "ar-SA". Use "en-SA" for Latin digits + "SAR". */
  locale?: string;
  /** Fraction digits. Default 2 (halalas). Set 0 for whole riyals. */
  decimals?: number;
}

/**
 * Format an amount in Saudi Riyals.
 *
 * @example
 * formatSar(1234.5)                    // "١٬٢٣٤٫٥٠ ر.س." (ar-SA, RTL marks omitted)
 * formatSar(1234.5, { locale: "en-SA" }) // "SAR 1,234.50"
 * formatSar(99, { decimals: 0, locale: "en-SA" }) // "SAR 99"
 *
 * @throws {RangeError} if `amount` is not a finite number.
 */
export function formatSar(amount: number, options: FormatSarOptions = {}): string {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new RangeError("amount must be a finite number");
  }
  const decimals = options.decimals ?? 2;
  return new Intl.NumberFormat(options.locale ?? "ar-SA", {
    style: "currency",
    currency: "SAR",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);
}
