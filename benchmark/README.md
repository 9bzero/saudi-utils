# Benchmark

A small, synthetic, reproducible corpus — regression evidence for the
format checks, not evidence about any real identifier.

## Corpus

110 labeled cases in `cases.json` across the six detailed validators
(IBAN, mobile, identity/iqama, CR, VAT, short address): valid shapes
in national/international/Arabic-digit forms, checksum mutations,
wrong prefixes/suffixes, length and character errors. Inputs are
illustrative shapes, not real people's identifiers. Each failure case
also labels the expected machine-readable error code.

## Run

```bash
npm run benchmark                 # builds, then prints metrics
node benchmark/run.mjs --write    # refresh results.json
```

## Current snapshot

| Metric | Result |
| --- | ---: |
| Cases | 110 |
| Exact matches (validity + error code) | 110 |
| True / false positives | 62 / 0 |
| True / false negatives | 48 / 0 |
| Precision / recall / F1 | 1.00 / 1.00 / 1.00 |

The corpus is published and easy to overfit; its job is to make
regressions visible. A stronger corpus would add independently
sourced examples (official documentation samples, anonymised form
rejects) reviewed against the published format rules.
