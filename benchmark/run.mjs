// Reproducible benchmark over the published labeled corpus in
// cases.json. Imports the built library (npm run benchmark builds
// first). Synthetic shapes only — this measures format-check
// behaviour, never whether an identifier exists.
// `node benchmark/run.mjs --write` refreshes results.json.
import { readFileSync, writeFileSync } from 'node:fs';
import {
  validateSaudiCrDetailed,
  validateSaudiIbanDetailed,
  validateSaudiIdDetailed,
  validateSaudiMobileDetailed,
  validateSaudiShortAddressDetailed,
  validateSaudiVatDetailed,
} from '../dist/index.js';

const corpus = JSON.parse(readFileSync(new URL('./cases.json', import.meta.url), 'utf8'));
const validators = {
  iban: validateSaudiIbanDetailed,
  mobile: validateSaudiMobileDetailed,
  id: validateSaudiIdDetailed,
  cr: validateSaudiCrDetailed,
  vat: validateSaudiVatDetailed,
  shortAddress: validateSaudiShortAddressDetailed,
};

export function runBenchmark() {
  let tp = 0, fp = 0, fn = 0, tn = 0, exact = 0;
  const failures = [];
  const byValidator = {};
  for (const c of corpus.cases) {
    const result = validators[c.validator](c.input);
    const codeOk = c.valid || !c.code || result.code === c.code;
    if (result.valid === c.valid && codeOk) exact++;
    else failures.push({ ...c, predicted: result });
    if (c.valid && result.valid) tp++;
    else if (!c.valid && result.valid) fp++;
    else if (c.valid && !result.valid) fn++;
    else tn++;
    byValidator[c.validator] ??= { cases: 0, exact: 0 };
    byValidator[c.validator].cases++;
    if (result.valid === c.valid && codeOk) byValidator[c.validator].exact++;
  }
  const precision = tp + fp === 0 ? 1 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 1 : tp / (tp + fn);
  const round = (n) => Math.round(n * 1000) / 1000;
  return {
    cases: corpus.cases.length,
    exactMatches: exact,
    truePositives: tp, trueNegatives: tn,
    falsePositives: fp, falseNegatives: fn,
    precision: round(precision), recall: round(recall),
    f1: round(2 * precision * recall / (precision + recall || 1)),
    byValidator,
    failures,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const runs = [];
  let metrics;
  for (let i = 0; i < 5; i++) {
    const start = performance.now();
    metrics = runBenchmark();
    runs.push(performance.now() - start);
  }
  runs.sort((a, b) => a - b);
  const { failures, ...summary } = metrics;
  console.log(JSON.stringify({
    ...summary,
    medianMsPerCorpus: Math.round(runs[2] * 10) / 10,
    failures,
  }, null, 2));
  if (process.argv.includes('--write')) {
    writeFileSync(new URL('./results.json', import.meta.url),
      JSON.stringify(summary, null, 2) + '\n');
  }
  if (failures.length > 0) process.exit(1);
}
