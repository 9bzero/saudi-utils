import { normalizeSaudiIban } from "./iban.js";
import { normalizeSaudiId } from "./identity.js";
import { normalizeSaudiMobile } from "./phone.js";
import { normalizeSaudiVat } from "./registration.js";

/**
 * Masking for logs, support screens and screenshots: keep just enough
 * to recognise a value, hide the rest. These return `null` for input
 * that is not shaped like the identifier, so a mistyped value is never
 * displayed as if it were a real one. Masking is a display aid, not
 * encryption — do not store masked values as a substitute for access
 * control.
 */

function maskMiddle(value: string, keepStart: number, keepEnd: number): string {
  const hidden = value.length - keepStart - keepEnd;
  return value.slice(0, keepStart) + "•".repeat(Math.max(hidden, 0)) + value.slice(-keepEnd);
}

/** "SA03 8000 … 7519" style: country + check digits and last 4 shown. */
export function maskSaudiIban(input: string): string | null {
  const compact = normalizeSaudiIban(input);
  if (compact === null) return null;
  return maskMiddle(compact, 4, 4).replace(/(.{4})/g, "$1 ").trim();
}

/** First digit (citizen/resident) and last 2 shown: "1•••••••78". */
export function maskSaudiId(input: string): string | null {
  const digits = normalizeSaudiId(input);
  if (digits === null) return null;
  return maskMiddle(digits, 1, 2);
}

/** "+966 5• ••• ••67" style: prefix and last 2 shown. */
export function maskSaudiMobile(input: string): string | null {
  const e164 = normalizeSaudiMobile(input);
  if (e164 === null) return null;
  return maskMiddle(e164, 5, 2);
}

/** First 3 and last 3 shown for a VAT number. */
export function maskSaudiVat(input: string): string | null {
  const digits = normalizeSaudiVat(input);
  if (digits === null) return null;
  return maskMiddle(digits, 3, 3);
}
