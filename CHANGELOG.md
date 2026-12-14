# Changelog

All notable changes to saudi-utils are documented here.
Format follows [Keep a Changelog](https://keepachangelog.com); versions
follow [Semantic Versioning](https://semver.org).

## [Unreleased]

### Added
- Saudi national identity / iqama number format checks:
  `isValidSaudiId`, `classifySaudiId` (`"citizen"` for a leading `1`,
  `"resident"` for a leading `2`, otherwise `null`), and
  `normalizeSaudiId`. Eastern Arabic (٠-٩) and Extended Arabic-Indic
  (۰-۹) digits are normalised and spaces/hyphens are ignored.
  Format check only: no checksum is verified, and a passing result
  does not prove a number was issued, is active, or belongs to a
  particular person.
