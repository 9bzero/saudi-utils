import { normalizeSaudiShortAddress } from "./address.js";
import { isValidSaudiIban, normalizeSaudiIban } from "./iban.js";
import { classifySaudiId, normalizeSaudiId } from "./identity.js";
import { toWesternDigits } from "./numerals.js";
import { normalizeSaudiMobile } from "./phone.js";
import { normalizeSaudiCr, normalizeSaudiVat } from "./registration.js";

/**
 * Detailed validation results: the same format checks as the boolean
 * validators, but with a machine-readable reason when input fails, so
 * a form can say *what* is wrong instead of just turning red.
 *
 * The limits are identical to the boolean versions: shape (plus IBAN
 * mod-97) only. `valid: true` never means an account, number or
 * registration exists or is active. Inputs are accepted as `unknown`
 * because form/JSON data is untyped; non-strings fail cleanly with
 * code `"not-a-string"` instead of throwing.
 */

export type ValidationErrorCode =
  | "not-a-string"
  | "empty"
  | "invalid-characters"
  | "invalid-length"
  | "invalid-prefix"
  | "invalid-suffix"
  | "invalid-checksum"
  | "invalid-format";

export type DetailedResult<T = string> =
  | { valid: true; value: T }
  | { valid: false; code: ValidationErrorCode; message: string };

function fail<T>(
  code: ValidationErrorCode,
  message: string,
): DetailedResult<T> {
  return { valid: false, code, message };
}

function asNonEmptyString(input: unknown): string | DetailedResult<never> {
  if (typeof input !== "string") {
    return fail("not-a-string", "Expected a string.");
  }
  if (input.trim() === "") return fail("empty", "Value is empty.");
  return input;
}

function digitsOf(input: string): string {
  return toWesternDigits(input).replace(/[\s-]/g, "");
}

/** Saudi IBAN with a reason: shape, then ISO 13616 mod-97 checksum. */
export function validateSaudiIbanDetailed(
  input: unknown,
): DetailedResult<string> {
  const s = asNonEmptyString(input);
  if (typeof s !== "string") return s;
  const compact = toWesternDigits(s).replace(/[\s-]/g, "").toUpperCase();
  if (!/^[A-Z0-9]+$/.test(compact)) {
    return fail("invalid-characters", "IBAN may contain letters and digits only.");
  }
  if (!compact.startsWith("SA")) {
    return fail("invalid-prefix", "A Saudi IBAN starts with SA.");
  }
  if (compact.length !== 24) {
    return fail("invalid-length", "A Saudi IBAN is 24 characters (SA + 22 digits).");
  }
  if (!/^\d{22}$/.test(compact.slice(2))) {
    return fail("invalid-characters", "After SA, a Saudi IBAN is 22 digits.");
  }
  if (normalizeSaudiIban(s) === null || !isValidSaudiIban(s)) {
    return fail(
      "invalid-checksum",
      "Shape is right but the mod-97 check digits do not match — a digit was probably mistyped.",
    );
  }
  return { valid: true, value: compact };
}

/** Saudi mobile with a reason. Value is the E.164 form. */
export function validateSaudiMobileDetailed(
  input: unknown,
): DetailedResult<string> {
  const s = asNonEmptyString(input);
  if (typeof s !== "string") return s;
  const e164 = normalizeSaudiMobile(s);
  if (e164 !== null) return { valid: true, value: e164 };
  const digits = toWesternDigits(s).replace(/[\s\-()]/g, "");
  if (!/^\+?\d+$/.test(digits)) {
    return fail("invalid-characters", "Mobile number may contain digits, spaces and a leading + only.");
  }
  if (digits.startsWith("+") && !digits.startsWith("+966")) {
    return fail("invalid-prefix", "Not a Saudi country code (+966).");
  }
  const subscriber = digits.replace(/^(\+966|00966|966|0)/, "");
  if (!subscriber.startsWith("5")) {
    return fail(
      "invalid-prefix",
      "Saudi mobile numbers start with 05 (landlines start with 01).",
    );
  }
  return fail(
    "invalid-length",
    "A Saudi mobile is 05 followed by 8 digits (10 digits nationally).",
  );
}

/** National identity / iqama shape with a reason. Value is the 10 digits. */
export function validateSaudiIdDetailed(
  input: unknown,
): DetailedResult<{ digits: string; kind: "citizen" | "resident" }> {
  const s = asNonEmptyString(input);
  if (typeof s !== "string") return s;
  const digits = digitsOf(s);
  if (!/^\d+$/.test(digits)) {
    return fail("invalid-characters", "Identity number is digits only.");
  }
  if (digits.length !== 10) {
    return fail("invalid-length", "Identity/iqama numbers are 10 digits.");
  }
  const kind = classifySaudiId(s);
  if (kind === null || normalizeSaudiId(s) === null) {
    return fail(
      "invalid-prefix",
      "Citizen identity numbers start with 1, iqama numbers with 2.",
    );
  }
  return { valid: true, value: { digits, kind } };
}

/** Commercial Registration shape with a reason. Shape only. */
export function validateSaudiCrDetailed(
  input: unknown,
): DetailedResult<string> {
  const s = asNonEmptyString(input);
  if (typeof s !== "string") return s;
  const digits = digitsOf(s);
  if (!/^\d+$/.test(digits)) {
    return fail("invalid-characters", "CR number is digits only.");
  }
  if (digits.length !== 10) {
    return fail("invalid-length", "CR numbers are 10 digits.");
  }
  if (normalizeSaudiCr(s) === null) {
    return fail("invalid-prefix", "CR numbers do not start with 0.");
  }
  return { valid: true, value: digits };
}

/** VAT registration shape with a reason. Shape only. */
export function validateSaudiVatDetailed(
  input: unknown,
): DetailedResult<string> {
  const s = asNonEmptyString(input);
  if (typeof s !== "string") return s;
  const digits = digitsOf(s);
  if (!/^\d+$/.test(digits)) {
    return fail("invalid-characters", "VAT number is digits only.");
  }
  if (digits.length !== 15) {
    return fail("invalid-length", "VAT numbers are 15 digits.");
  }
  if (!digits.startsWith("3")) {
    return fail("invalid-prefix", "VAT numbers start with 3.");
  }
  if (normalizeSaudiVat(s) === null) {
    return fail("invalid-suffix", "VAT numbers end with 3.");
  }
  return { valid: true, value: digits };
}

/** National Address short address shape with a reason. Shape only. */
export function validateSaudiShortAddressDetailed(
  input: unknown,
): DetailedResult<string> {
  const s = asNonEmptyString(input);
  if (typeof s !== "string") return s;
  const code = normalizeSaudiShortAddress(s);
  if (code !== null) return { valid: true, value: code };
  const compact = toWesternDigits(s).trim().toUpperCase().replace(/[\s-]/g, "");
  if (compact.length !== 8) {
    return fail(
      "invalid-length",
      "A short address is 8 characters: 4 letters + 4 digits (e.g. RRRD2929).",
    );
  }
  return fail(
    "invalid-format",
    "A short address is 4 letters followed by 4 digits (e.g. RRRD2929).",
  );
}
