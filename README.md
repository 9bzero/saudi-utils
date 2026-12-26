# Is this Saudi identifier shaped correctly?

[![CI](https://github.com/9bzero/saudi-utils/actions/workflows/ci.yml/badge.svg)](https://github.com/9bzero/saudi-utils/actions/workflows/ci.yml) [![Release](https://img.shields.io/github/v/release/9bzero/saudi-utils)](https://github.com/9bzero/saudi-utils/releases) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Zero-dependency TypeScript utilities for the Saudi formats every
local product ends up re-implementing** — IBAN, mobile numbers,
national identity / iqama, Commercial Registration and VAT shapes,
National Address short address, Hijri (Umm al-Qura) dates, Arabic
numerals and text normalisation, and SAR currency formatting. With
detailed error reasons for forms and masking helpers for logs.

مكتبة TypeScript بدون أي اعتماديات لتنسيق الصيغ السعودية الشائعة والتحقق الصيغي منها، مع أسباب خطأ مفصّلة للنماذج وأدوات إخفاء للسجلات.

- **Arabic-digit friendly:** `٠٥٥ ١٢٣ ٤٥٦٧` normalises to
  `+966551234567`; spaces, hyphens and `+966`/`00966` forms accepted.
- **Reasons, not just red borders:** `validateSaudiIbanDetailed()`
  distinguishes a checksum typo from a wrong country or length, with
  a machine-readable `code` for your form messages.
- **Local-first:** no network calls, no data collection, tree-shakeable
  ESM with TypeScript declarations, Node ≥ 18 or a modern browser.

> **Format checks only.** These functions check publicly documented
> shapes — plus the ISO 13616 mod-97 checksum for IBAN. A passing result
> means "shaped correctly", never "this account / number / registration
> exists or is active". Official verification belongs to the bank, the
> Ministry of Commerce, ZATCA and Saudi Post (SPL).

**[Try it in your browser](https://9bzero.github.io/saudi-utils/)** —
every function runs locally in the page; nothing is uploaded.

## 10-second demo

```bash
git clone https://github.com/9bzero/saudi-utils.git
cd saudi-utils
npm install && npm test   # 74 tests
npm run benchmark         # labeled corpus, see below
```

> **Name warning:** this project is not published to npm yet, and the
> unscoped name `saudi-utils` on npm belongs to a different project.
> `npm install saudi-utils` will not get you this library — clone it,
> or vendor `dist/` after `npm run build`, until a scoped package is
> published.

## Evidence, not adjectives

| Check | Published result |
| --- | ---: |
| Benchmark cases | 110 labeled inputs across 6 validators |
| Exact validity + error-code matches | 110 / 110 |
| Precision / recall / F1 | 1.00 / 1.00 / 1.00 |
| Tests | 74 passing |
| Runtime dependencies | 0 |

Reproduce it: `npm run benchmark`. The corpus is synthetic and
published in [`benchmark/`](benchmark/) — illustrative shapes, not
real identifiers — so treat it as regression evidence. Comparison
with neighbouring libraries, including where they cover more:
[`docs/COMPARISON.md`](docs/COMPARISON.md).

## Install

Clone and build it locally (see the name warning above):

```bash
git clone https://github.com/9bzero/saudi-utils.git
cd saudi-utils
npm install
npm run build
```

Requires Node.js ≥ 18 or a modern browser (for `Intl` with the
`islamic-umalqura` calendar). Builds ESM with TypeScript declarations.

## Usage

```ts
import {
  isValidSaudiIban,
  parseSaudiIban,
  normalizeSaudiMobile,
  formatSaudiMobile,
  isValidSaudiId,
  classifySaudiId,
  isValidSaudiCrFormat,
  isValidSaudiVatFormat,
  formatHijriDate,
  toWesternDigits,
  formatSar,
  validateSaudiIbanDetailed,
  isValidSaudiShortAddress,
  maskSaudiId,
} from "saudi-utils";

// IBAN — shape + mod-97 checksum, grouping, bank code
isValidSaudiIban("SA03 8000 0000 6080 1016 7519"); // true
isValidSaudiIban("SA0380000000608010167518"); // false (checksum)
parseSaudiIban("SA0380000000608010167519")?.bankCode; // "80"

// Mobile — accepts 05…, +9665…, 009665…, spaces, Arabic digits
normalizeSaudiMobile("٠٥٥ ١٢٣ ٤٥٦٧"); // "+966551234567"
formatSaudiMobile("0551234567", "national"); // "055 123 4567"

// Identity / iqama — shape only, see the note above
isValidSaudiId("1012345678"); // true (citizen shape, starts with 1)
classifySaudiId("٢٠١٢٣٤٥٦٧٨"); // "resident" (iqama shape, starts with 2)
classifySaudiId("3012345678"); // null

// CR / VAT — shape only, see the note above
isValidSaudiCrFormat("1010123456"); // true (10 digits)
isValidSaudiVatFormat("310122393500003"); // true (15 digits, starts/ends with 3)

// Hijri date (Umm al-Qura, via Intl)
formatHijriDate(new Date(), { timeZone: "Asia/Riyadh" }); // "٤ رجب ١٤٤٨ هـ"
formatHijriDate(new Date(), { locale: "en-SA" }); // "4 Rajab 1448 AH"

// Detailed reasons for forms, short address, masking for logs
validateSaudiIbanDetailed("SA0380000000608010167518");
// { valid: false, code: "invalid-checksum", message: "Shape is right but…" }
isValidSaudiShortAddress("rrrd 2929"); // true (shape only)
maskSaudiId("1012345678"); // "1•••••••78"

// Numerals & currency
toWesternDigits("٠٥٥١٢٣٤٥٦٧"); // "0551234567"
formatSar(1234.5); // "١٬٢٣٤٫٥٠ ر.س."
formatSar(1234.5, { locale: "en-SA" }); // "SAR 1,234.50"
```

Validators return `boolean`; normalisers/formatters return `null` for
invalid input instead of throwing or silently "fixing" a mistyped value.
`formatSar` and the Hijri functions throw `RangeError` on non-finite
amounts / invalid dates, matching `Intl` behaviour.

## API

| Function | Returns | Notes |
| --- | --- | --- |
| `isValidSaudiIban(input)` | `boolean` | `SA` + 22 digits, mod-97 = 1 |
| `normalizeSaudiIban(input)` | `string \| null` | Compact form if the shape matches (checksum not required) |
| `formatSaudiIban(input)` | `string \| null` | Groups of four; `null` unless fully valid |
| `parseSaudiIban(input)` | `SaudiIbanParts \| null` | `checkDigits`, `bankCode` (2 digits), `accountNumber` (18 digits) |
| `getSaudiIbanBankCode(input)` | `string \| null` | Bank code only; no bank-name registry is bundled |
| `isValidSaudiMobile(input)` | `boolean` | `05…` / `5…` / `9665…` / `+9665…` / `009665…` |
| `normalizeSaudiMobile(input)` | `string \| null` | E.164, e.g. `+966551234567` |
| `parseSaudiMobile(input)` | `SaudiMobileParts \| null` | Country code, subscriber, E.164, national |
| `formatSaudiMobile(input, style?)` | `string \| null` | `"e164"` (default), `"international"`, `"national"` |
| `isValidSaudiId(input)` | `boolean` | 10 digits starting with `1` (citizen) or `2` (resident/iqama). Shape only |
| `classifySaudiId(input)` | `"citizen" \| "resident" \| null` | By first digit; `null` if misshapen. Shape only |
| `normalizeSaudiId(input)` | `string \| null` | The 10 digits (Arabic digits/spaces/hyphens normalised) |
| `isValidSaudiCrFormat(input)` | `boolean` | Exactly 10 digits, first ≠ 0. Shape only |
| `normalizeSaudiCr(input)` | `string \| null` | The 10 digits |
| `isValidSaudiVatFormat(input)` | `boolean` | 15 digits, starts and ends with `3`. Shape only |
| `normalizeSaudiVat(input)` | `string \| null` | The 15 digits |
| `toHijriParts(date, options?)` | `HijriDateParts` | `{ day, month, year, monthName }`, Umm al-Qura |
| `formatHijriDate(date, options?)` | `string` | `ar-SA` long form by default; `locale`, `timeZone`, `dateStyle` options |
| `toWesternDigits(input)` | `string` | ٠-٩ and ۰-۹ → 0-9 |
| `toEasternArabicDigits(input)` | `string` | 0-9 → ٠-٩ |
| `hasArabicDigits(input)` | `boolean` | Any Eastern/Extended Arabic digit present |
| `formatSar(amount, options?)` | `string` | `ar-SA` by default; `locale`, `decimals` options |
| `normalizeArabicText(input, options?)` | `string` | Diacritics/tatweel stripped, alef/ى folded, digits westernised (all configurable) |
| `normalizeArabicForSearch(input)` | `string` | Aggressive matching key (also ة→ه, hamza carriers) — never for display |
| `stripArabicDiacritics` / `removeTatweel` | `string` | The individual steps |
| `isPredominantlyArabic(input)` | `boolean` | Letter-count heuristic, not language identification |
| `isValidSaudiShortAddress(input)` / `normalize…` / `parse…` | `boolean` / `string \| null` / parts | National Address short address: 4 letters + 4-digit building number. Shape only |
| `validateSaudi{Iban,Mobile,Id,Cr,Vat,ShortAddress}Detailed(input)` | `DetailedResult` | Same checks with a machine-readable failure `code` + message; accepts `unknown`, never throws |
| `maskSaudi{Iban,Id,Mobile,Vat}(input)` | `string \| null` | Log/screen-safe masking; `null` for misshapen input |

Arabic normalisation is deterministic local string processing — useful
as a search/dedup key or preprocessing before embeddings/LLM prompts.
It is lossy by design: keep the original text for display.

### Honest limits

- **Identity / iqama numbers:** only the 10-digit shape and the
  leading `1` (citizen) / `2` (resident) convention are checked; no
  checksum is verified, and a passing result does not prove the
  number was issued, is active, or belongs to a particular person.
- **CR numbers:** leading digits historically reflect the issuing
  region/branch (many Riyadh registrations start 10/11/12; other
  regions differ), so no prefix is enforced. There is no public
  checksum to verify.
- **VAT numbers:** only the published 15-digit, starts-and-ends-with-3
  shape is checked.
- **Mobile numbers:** operator allocation and whether a number is in
  service are not checked.
- **Short address:** the 4-letter + 4-digit shape is checked; which
  building a code resolves to, or whether it is registered, needs
  Saudi Post's official service.
- **Masking** is a display aid, not encryption or access control.
- **Hijri dates:** calculated Umm al-Qura calendar via `Intl`;
  official month-start announcements can differ. Pass `timeZone`
  (e.g. `"Asia/Riyadh"`) so servers in other zones agree on the day.

## FAQ

**Does `valid: true` mean the IBAN account exists?** No. It means
the shape and mod-97 check digits are consistent, which catches most
typos. Existence and ownership are the bank's to confirm.

**Why accept Arabic digits and messy spacing?** Because Saudi users
paste numbers that way. Normalisers are explicit about what they
accept, and validators never silently "fix" a value into a different
one — a checksum failure stays a failure, with a reason.

**Why no bank-name lookup or Hijri→Gregorian conversion?** Bank-code
assignments change and shipping a stale registry would be worse than
none; the code is returned for your own mapping. Hijri display uses
the platform `Intl` Umm al-Qura calendar; parsing Hijri input back
needs month-length tables this library deliberately does not fake.

**Can I `npm install saudi-utils`?** Not this project — see the name
warning at the top. Clone and build until a scoped package exists.

## Playground

A small Vite page exercising every function in the browser — nothing
leaves the device. Live at https://9bzero.github.io/saudi-utils/ or run
it locally:

```bash
npm install
npm run dev          # playground
npm test             # vitest suite
npm run benchmark    # labeled corpus in benchmark/
npm run build        # library → dist/ (ESM + .d.ts)
npm run build:playground
```

## License

[MIT](LICENSE)

## Related tools

Part of a small local-first toolkit for Arabic AI workflows:

- [arabic-prompt-check](https://github.com/9bzero/arabic-prompt-check) — lint Arabic prompts before they reach a model.
- [ai-output-validator](https://github.com/9bzero/ai-output-validator) — validate structured model output and flag leaks.
- [rag-eval-lite](https://github.com/9bzero/rag-eval-lite) — measure retrieval quality locally.
- [rtl-check](https://github.com/9bzero/rtl-check) — catch Arabic/BiDi and RTL CSS problems.
- [env-check](https://github.com/9bzero/env-check) — validate environment and LLM configuration safely.
