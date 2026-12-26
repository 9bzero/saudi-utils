import corpusJson from "../benchmark/cases.json";
import { describe, expect, it } from "vitest";
import {
  validateSaudiCrDetailed,
  validateSaudiIbanDetailed,
  validateSaudiIdDetailed,
  validateSaudiMobileDetailed,
  validateSaudiShortAddressDetailed,
  validateSaudiVatDetailed,
} from "../src/index.js";

const corpus = corpusJson as {
  cases: { validator: string; input: string; valid: boolean; code?: string }[];
};
const validators: Record<string, (input: unknown) => { valid: boolean; code?: string }> = {
  iban: validateSaudiIbanDetailed,
  mobile: validateSaudiMobileDetailed,
  id: validateSaudiIdDetailed,
  cr: validateSaudiCrDetailed,
  vat: validateSaudiVatDetailed,
  shortAddress: validateSaudiShortAddressDetailed,
};

describe("published benchmark corpus", () => {
  it("every labeled case matches validity and error code", () => {
    for (const c of corpus.cases) {
      const result = validators[c.validator]!(c.input);
      expect(result.valid, `${c.validator} ${JSON.stringify(c.input)}`).toBe(c.valid);
      if (!c.valid && c.code) expect(result.code).toBe(c.code);
    }
  });
});
