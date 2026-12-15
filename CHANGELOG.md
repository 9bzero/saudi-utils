# Changelog

All notable changes to saudi-utils are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com); versions
follow [Semantic Versioning](https://semver.org).

## [Unreleased]

### Added

- Community and package metadata: contribution and security guides, issue and pull-request templates, README badges, related-tool links, and npm-ready repository metadata.

### Added
- Arabic text normalisation utilities (`src/arabic-text.ts`):
  `normalizeArabicText` (diacritics/tatweel stripping, alef and
  alef-maksura folding, optional teh-marbuta/hamza-carrier folding,
  digit-system conversion, NFKC presentation-form folding),
  `normalizeArabicForSearch` aggressive matching preset,
  `stripArabicDiacritics`, `removeTatweel`, and the letter-count
  heuristic `isPredominantlyArabic`. Deterministic local processing
  for search/dedup keys and pre-embedding/LLM preprocessing — no
  model, no network; lossy by design, keep originals for display.
- Saudi national identity / iqama number format checks:
  `isValidSaudiId`, `classifySaudiId` (`"citizen"` for a leading `1`,
  `"resident"` for a leading `2`, otherwise `null`), and
  `normalizeSaudiId`. Eastern Arabic (٠-٩) and Extended Arabic-Indic
  (۰-۹) digits are normalised and spaces/hyphens are ignored.
  Format check only: no checksum is verified, and a passing result
  does not prove a number was issued, is active, or belongs to a
  particular person.
