/**
 * Deterministic Arabic text normalisation for search, deduplication and
 * as a preprocessing step before embeddings / LLM prompts.
 *
 * This is plain Unicode string processing that runs locally — there is
 * no model, no API key and no "AI" involved. Normalisation is lossy by
 * design (diacritics and letter variants are folded), so keep the
 * original text for display and use the normalised form only as a
 * matching / indexing key.
 */

import { toEasternArabicDigits, toWesternDigits } from "./numerals.js";

export interface NormalizeArabicOptions {
  /** Remove harakat / tanwin / shadda (U+064B–U+0652, U+0670). Default true. */
  stripDiacritics?: boolean;
  /** Remove tatweel/kashida (U+0640). Default true. */
  stripTatweel?: boolean;
  /** Fold إ أ آ ٱ to ا. Default true. */
  unifyAlef?: boolean;
  /** Fold ى (alef maksura) to ي. Default true. */
  alefMaksuraToYeh?: boolean;
  /** Fold ة (teh marbuta) to ه. Default false — it changes meaning in display text. */
  tehMarbutaToHeh?: boolean;
  /** Fold ؤ to و and ئ to ي. Default false. */
  unifyHamzaCarriers?: boolean;
  /** Digit system for the output. Default "western". */
  digits?: "western" | "eastern" | "keep";
  /** Collapse runs of whitespace and trim. Default true. */
  collapseWhitespace?: boolean;
}

const DIACRITICS = /[ً-ْٰۖ-ۭ]/g;
const TATWEEL = /ـ/g;

/** Remove Arabic vowel marks (harakat, tanwin, shadda, superscript alef). */
export function stripArabicDiacritics(input: string): string {
  return input.replace(DIACRITICS, "");
}

/** Remove tatweel/kashida elongation characters (ـ). */
export function removeTatweel(input: string): string {
  return input.replace(TATWEEL, "");
}

/**
 * Normalise Arabic text for matching.
 *
 * Presentation-form characters (common in PDF copy/paste and some LLM
 * output) are folded to standard code points via NFKC first.
 *
 * @example
 * normalizeArabicText("ٱلسَّلَامُ عَلَيْكُم ١٢٣") // "السلام عليكم 123"
 * normalizeArabicText("مدرسةٌ كبيرة") // "مدرسة كبيرة" (ة kept by default)
 */
export function normalizeArabicText(
  input: string,
  options: NormalizeArabicOptions = {},
): string {
  const {
    stripDiacritics = true,
    stripTatweel = true,
    unifyAlef = true,
    alefMaksuraToYeh = true,
    tehMarbutaToHeh = false,
    unifyHamzaCarriers = false,
    digits = "western",
    collapseWhitespace = true,
  } = options;

  let out = String(input).normalize("NFKC");
  if (stripTatweel) out = removeTatweel(out);
  if (stripDiacritics) out = stripArabicDiacritics(out);
  if (unifyAlef) out = out.replace(/[إأآٱ]/g, "ا");
  if (alefMaksuraToYeh) out = out.replace(/ى/g, "ي");
  if (tehMarbutaToHeh) out = out.replace(/ة/g, "ه");
  if (unifyHamzaCarriers) out = out.replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  if (digits === "western") out = toWesternDigits(out);
  else if (digits === "eastern") out = toEasternArabicDigits(out);
  if (collapseWhitespace) out = out.replace(/\s+/g, " ").trim();
  return out;
}

/**
 * Aggressive preset for search indexes / fuzzy matching keys: also folds
 * ة→ه and hamza carriers. Two strings that differ only in spelling
 * variants map to the same key; never show this form to users.
 */
export function normalizeArabicForSearch(input: string): string {
  return normalizeArabicText(input, {
    tehMarbutaToHeh: true,
    unifyHamzaCarriers: true,
  }).toLowerCase();
}

/**
 * Heuristic: does this text look predominantly Arabic? Counts Arabic
 * letters vs Latin letters; digits/punctuation are ignored. Returns
 * false for empty/neutral text. Useful for routing text to an Arabic
 * pipeline — it is a letter count, not language identification.
 */
export function isPredominantlyArabic(input: string): boolean {
  const arabic = (input.match(/[؀-ۿݐ-ݿ]/g) ?? []).length;
  const latin = (input.match(/[A-Za-z]/g) ?? []).length;
  return arabic > 0 && arabic >= latin;
}
