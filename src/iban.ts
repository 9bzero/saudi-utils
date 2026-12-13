import { toWesternDigits } from "./numerals.js";

/**
 * Saudi IBAN format handling.
 *
 * A Saudi IBAN is 24 characters: `SA` + 2 check digits + 2-digit bank
 * code + 18-digit account number (BBAN). Validation here is the public
 * ISO 13616 mod-97 check only — it proves the string is well-formed and
 * free of most transcription errors. It does NOT prove the account
 * exists, is open, or belongs to anyone. No network calls are made.
 */

export interface SaudiIbanParts {
  /** Always "SA". */
  countryCode: "SA";
  /** The two ISO 13616 check digits. */
  checkDigits: string;
  /** The 2-digit bank code that follows the check digits. */
  bankCode: string;
  /** The remaining 18 digits (account number within the bank). */
  accountNumber: string;
  /** Compact electronic format, e.g. "SA0380000000608010167519". */
  electronic: string;
  /** Print format in groups of four, e.g. "SA03 8000 0000 6080 1016 7519". */
  formatted: string;
}

const SAUDI_IBAN_PATTERN = /^SA\d{22}$/;

/**
 * Strip spaces/hyphens, uppercase, and convert Arabic digits.
 * Returns the compact form if it has the Saudi IBAN *shape*
 * (SA + 22 digits), regardless of the mod-97 checksum, else `null`.
 */
export function normalizeSaudiIban(input: string): string | null {
  if (typeof input !== "string") return null;
  const compact = toWesternDigits(input).replace(/[\s-]/g, "").toUpperCase();
  return SAUDI_IBAN_PATTERN.test(compact) ? compact : null;
}

/** ISO 13616 mod-97 remainder; a valid IBAN yields exactly 1. */
function mod97(iban: string): number {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    // Letters map to two digits (A=10 … Z=35); digits stay as they are.
    const digits =
      ch >= "A" && ch <= "Z" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const d of digits) {
      remainder = (remainder * 10 + (d.charCodeAt(0) - 48)) % 97;
    }
  }
  return remainder;
}

/**
 * True if the input is a Saudi IBAN with correct shape *and* a valid
 * mod-97 checksum. Format check only — not an account lookup.
 *
 * @example
 * isValidSaudiIban("SA03 8000 0000 6080 1016 7519") // true
 * isValidSaudiIban("SA0380000000608010167518")      // false (checksum)
 */
export function isValidSaudiIban(input: string): boolean {
  const compact = normalizeSaudiIban(input);
  return compact !== null && mod97(compact) === 1;
}

/**
 * Group a valid Saudi IBAN in fours for display.
 * Returns `null` for anything that is not a valid Saudi IBAN,
 * so a mistyped IBAN is never silently reformatted as if it were fine.
 */
export function formatSaudiIban(input: string): string | null {
  const compact = normalizeSaudiIban(input);
  if (compact === null || mod97(compact) !== 1) return null;
  return compact.replace(/(.{4})/g, "$1 ").trim();
}

/**
 * Split a valid Saudi IBAN into its parts, or `null` if invalid.
 * The bank code is returned as-is; mapping codes to bank names is left
 * to the caller, since assignments change and this library ships no
 * registry data.
 */
export function parseSaudiIban(input: string): SaudiIbanParts | null {
  const compact = normalizeSaudiIban(input);
  if (compact === null || mod97(compact) !== 1) return null;
  return {
    countryCode: "SA",
    checkDigits: compact.slice(2, 4),
    bankCode: compact.slice(4, 6),
    accountNumber: compact.slice(6),
    electronic: compact,
    formatted: compact.replace(/(.{4})/g, "$1 ").trim(),
  };
}

/** The 2-digit bank code of a valid Saudi IBAN, or `null` if invalid. */
export function getSaudiIbanBankCode(input: string): string | null {
  return parseSaudiIban(input)?.bankCode ?? null;
}
