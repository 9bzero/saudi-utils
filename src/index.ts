/**
 * saudi-utils — zero-dependency TypeScript utilities for Saudi format
 * validation and formatting.
 *
 * Every validator here is a *format* check on publicly documented
 * shapes (plus the ISO 13616 mod-97 checksum for IBAN). Nothing here
 * verifies that an account, number, or registration exists or is
 * active, and nothing makes network calls or collects data.
 */

export {
  toWesternDigits,
  toEasternArabicDigits,
  hasArabicDigits,
} from "./numerals.js";

export {
  normalizeSaudiIban,
  isValidSaudiIban,
  formatSaudiIban,
  parseSaudiIban,
  getSaudiIbanBankCode,
  type SaudiIbanParts,
} from "./iban.js";

export {
  normalizeSaudiMobile,
  isValidSaudiMobile,
  parseSaudiMobile,
  formatSaudiMobile,
  type SaudiMobileFormat,
  type SaudiMobileParts,
} from "./phone.js";

export {
  isValidSaudiId,
  classifySaudiId,
  normalizeSaudiId,
  type SaudiIdKind,
} from "./identity.js";

export {
  isValidSaudiCrFormat,
  normalizeSaudiCr,
  isValidSaudiVatFormat,
  normalizeSaudiVat,
} from "./registration.js";

export {
  toHijriParts,
  formatHijriDate,
  type HijriDateParts,
  type HijriOptions,
} from "./hijri.js";

export { formatSar, type FormatSarOptions } from "./currency.js";

export {
  normalizeArabicText,
  normalizeArabicForSearch,
  stripArabicDiacritics,
  removeTatweel,
  isPredominantlyArabic,
  type NormalizeArabicOptions,
} from "./arabic-text.js";

export {
  normalizeSaudiShortAddress,
  isValidSaudiShortAddress,
  parseSaudiShortAddress,
  type SaudiShortAddressParts,
} from "./address.js";

export {
  validateSaudiIbanDetailed,
  validateSaudiMobileDetailed,
  validateSaudiIdDetailed,
  validateSaudiCrDetailed,
  validateSaudiVatDetailed,
  validateSaudiShortAddressDetailed,
  type DetailedResult,
  type ValidationErrorCode,
} from "./detailed.js";

export {
  maskSaudiIban,
  maskSaudiId,
  maskSaudiMobile,
  maskSaudiVat,
} from "./mask.js";
