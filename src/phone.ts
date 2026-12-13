import { toWesternDigits } from "./numerals.js";

/**
 * Saudi mobile number format handling.
 *
 * Accepted inputs (spaces, hyphens and parentheses are ignored, and
 * Arabic digits are converted):
 *   05xxxxxxxx    national format
 *   5xxxxxxxx     national format without the trunk 0
 *   9665xxxxxxxx  country code without +
 *   +9665xxxxxxxx international format
 *   009665xxxxxxxx international call prefix
 *
 * This is a format check only: it does not verify that the number is
 * allocated to an operator or currently in service.
 */

export type SaudiMobileFormat = "e164" | "international" | "national";

export interface SaudiMobileParts {
  /** Country calling code, always "966". */
  countryCode: "966";
  /** The 9-digit subscriber number, always starting with 5. */
  subscriberNumber: string;
  /** E.164 form, e.g. "+966551234567". */
  e164: string;
  /** National form, e.g. "0551234567". */
  national: string;
}

/**
 * Normalise a Saudi mobile number to E.164 (`+9665xxxxxxxx`),
 * or return `null` if it is not a Saudi mobile number in shape.
 *
 * @example
 * normalizeSaudiMobile("055 123 4567")   // "+966551234567"
 * normalizeSaudiMobile("+966551234567")  // "+966551234567"
 * normalizeSaudiMobile("0112345678")     // null (landline shape)
 */
export function normalizeSaudiMobile(input: string): string | null {
  return parseSaudiMobile(input)?.e164 ?? null;
}

/** True if the input is shaped like a Saudi mobile number. */
export function isValidSaudiMobile(input: string): boolean {
  return parseSaudiMobile(input) !== null;
}

/** Split a Saudi mobile number into parts, or `null` if invalid. */
export function parseSaudiMobile(input: string): SaudiMobileParts | null {
  if (typeof input !== "string") return null;
  let digits = toWesternDigits(input).replace(/[\s\-()]/g, "");

  if (digits.startsWith("+")) {
    digits = digits.slice(1);
    if (!digits.startsWith("966")) return null;
    digits = digits.slice(3);
  } else if (digits.startsWith("00966")) {
    digits = digits.slice(5);
  } else if (digits.startsWith("966") && digits.length === 12) {
    digits = digits.slice(3);
  } else if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  if (!/^5\d{8}$/.test(digits)) return null;

  return {
    countryCode: "966",
    subscriberNumber: digits,
    e164: `+966${digits}`,
    national: `0${digits}`,
  };
}

/**
 * Format a Saudi mobile number for display, or `null` if invalid.
 * - "e164"          → "+966551234567"   (default, for storage/APIs)
 * - "international" → "+966 55 123 4567"
 * - "national"      → "055 123 4567"
 */
export function formatSaudiMobile(
  input: string,
  format: SaudiMobileFormat = "e164",
): string | null {
  const parts = parseSaudiMobile(input);
  if (parts === null) return null;
  const s = parts.subscriberNumber;
  switch (format) {
    case "e164":
      return parts.e164;
    case "international":
      return `+966 ${s.slice(0, 2)} ${s.slice(2, 5)} ${s.slice(5)}`;
    case "national":
      return `0${s.slice(0, 2)} ${s.slice(2, 5)} ${s.slice(5)}`;
  }
}
