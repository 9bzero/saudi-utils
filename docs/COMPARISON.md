# How saudi-utils compares

Neighbouring projects solve overlapping slices. This page is about
scope, not a benchmark of competitors.

- **The npm package named `saudi-utils`** (a different project) is a
  strict TypeScript validator set for Saudi identifiers, banking, tax,
  telecom and National Address data, with detailed results. It is
  published on npm; this repository is not, which is why the README
  carries a name warning. Its validators are deliberately strict
  (canonical input only); this library is deliberately forgiving on
  input form — Arabic digits, spacing, `+966`/`00966` variants —
  because it targets user-typed form data, and adds Hijri/SAR
  formatting, Arabic text normalisation, masking and a playground.
- **General IBAN / phone libraries** (e.g. `iban`, `libphonenumber`)
  cover every country with maintained registries. If you need
  non-Saudi numbers or bank metadata, use them; they will not check
  iqama/CR/VAT/short-address shapes or format Hijri dates.
- **Arabic utility kits** cover more countries and extras such as
  amounts-in-words and ZATCA QR payloads. This library stays Saudi
  only and format-only, with no registry data to go stale.

Where this library is weaker, plainly: no npm package yet (and the
unscoped name is taken), no bank-name registry, no Hijri parsing, no
VAT calculation, no official verification of anything. Where it aims
to be strong: forgiving normalisation of real user input, reasons a
form can show, masking for logs, and published evidence for every
validator.
