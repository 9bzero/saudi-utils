/**
 * Conversion between Western digits (0-9), Eastern Arabic digits
 * (٠١٢٣٤٥٦٧٨٩, U+0660–U+0669) and Extended Arabic-Indic digits
 * (۰۱۲۳۴۵۶۷۸۹, U+06F0–U+06F9).
 *
 * Only digit characters are touched; every other character (letters,
 * punctuation, spaces, signs) is passed through unchanged.
 */

const EASTERN_ARABIC_ZERO = 0x0660; // ٠
const EXTENDED_ARABIC_ZERO = 0x06f0; // ۰
const WESTERN_ZERO = 0x30; // 0

/**
 * Convert Eastern Arabic (٠-٩) and Extended Arabic-Indic (۰-۹) digits
 * to Western digits (0-9). Useful before parsing user input.
 *
 * @example
 * toWesternDigits("٠٥٥١٢٣٤٥٦٧") // "0551234567"
 */
export function toWesternDigits(input: string): string {
  return input.replace(/[٠-٩۰-۹]/g, (ch) => {
    const code = ch.codePointAt(0) ?? WESTERN_ZERO;
    const digit =
      code >= EXTENDED_ARABIC_ZERO
        ? code - EXTENDED_ARABIC_ZERO
        : code - EASTERN_ARABIC_ZERO;
    return String(digit);
  });
}

/**
 * Convert Western digits (0-9) to Eastern Arabic digits (٠-٩),
 * the form commonly used in Saudi Arabic interfaces.
 * Extended Arabic-Indic digits are also normalised to Eastern Arabic.
 *
 * @example
 * toEasternArabicDigits("0551234567") // "٠٥٥١٢٣٤٥٦٧"
 */
export function toEasternArabicDigits(input: string): string {
  return toWesternDigits(input).replace(/[0-9]/g, (ch) =>
    String.fromCodePoint(EASTERN_ARABIC_ZERO + (ch.codePointAt(0)! - WESTERN_ZERO)),
  );
}

/** True if the string contains at least one Eastern/Extended Arabic digit. */
export function hasArabicDigits(input: string): boolean {
  return /[٠-٩۰-۹]/.test(input);
}
