import { describe, expect, it } from "vitest";
import {
  formatSaudiIban,
  getSaudiIbanBankCode,
  isValidSaudiIban,
  normalizeSaudiIban,
  parseSaudiIban,
} from "../src/index.js";

// Checksum-valid examples (mod-97 verified), not real customer accounts.
const VALID = [
  "SA0380000000608010167519",
  "SA4420000001234567891234",
  "SA0910000000000000000001",
  "SA8830000000000000000000",
  "SA0699999999999999999999",
];

describe("isValidSaudiIban", () => {
  it.each(VALID)("accepts checksum-valid IBAN %s", (iban) => {
    expect(isValidSaudiIban(iban)).toBe(true);
  });

  it("accepts grouped, lowercase, hyphenated and Arabic-digit forms", () => {
    expect(isValidSaudiIban("SA03 8000 0000 6080 1016 7519")).toBe(true);
    expect(isValidSaudiIban("sa0380000000608010167519")).toBe(true);
    expect(isValidSaudiIban("SA03-8000-0000-6080-1016-7519")).toBe(true);
    expect(isValidSaudiIban("SA٠٣٨٠٠٠٠٠٠٠٦٠٨٠١٠١٦٧٥١٩")).toBe(true);
  });

  it("rejects a wrong checksum (single digit changed)", () => {
    expect(isValidSaudiIban("SA0380000000608010167518")).toBe(false);
    expect(isValidSaudiIban("SA0480000000608010167519")).toBe(false);
  });

  it("rejects wrong length, country and characters", () => {
    expect(isValidSaudiIban("SA038000000060801016751")).toBe(false); // 23
    expect(isValidSaudiIban("SA03800000006080101675199")).toBe(false); // 25
    expect(isValidSaudiIban("AE0380000000608010167519")).toBe(false);
    expect(isValidSaudiIban("SA03800000006080101675AB")).toBe(false);
    expect(isValidSaudiIban("")).toBe(false);
    expect(isValidSaudiIban("SA")).toBe(false);
    expect(isValidSaudiIban("0380000000608010167519")).toBe(false);
  });
});

describe("normalizeSaudiIban", () => {
  it("compacts shape-valid input even if checksum is wrong", () => {
    expect(normalizeSaudiIban("sa03 8000 0000 6080 1016 7518")).toBe(
      "SA0380000000608010167518",
    );
  });

  it("returns null for misshapen input", () => {
    expect(normalizeSaudiIban("hello")).toBeNull();
    expect(normalizeSaudiIban("")).toBeNull();
  });
});

describe("formatSaudiIban / parseSaudiIban / getSaudiIbanBankCode", () => {
  it("formats in groups of four", () => {
    expect(formatSaudiIban("SA0380000000608010167519")).toBe(
      "SA03 8000 0000 6080 1016 7519",
    );
  });

  it("parses into parts", () => {
    expect(parseSaudiIban("SA03 8000 0000 6080 1016 7519")).toEqual({
      countryCode: "SA",
      checkDigits: "03",
      bankCode: "80",
      accountNumber: "000000608010167519",
      electronic: "SA0380000000608010167519",
      formatted: "SA03 8000 0000 6080 1016 7519",
    });
    expect(getSaudiIbanBankCode("SA4420000001234567891234")).toBe("20");
  });

  it("returns null instead of formatting an invalid IBAN", () => {
    expect(formatSaudiIban("SA0380000000608010167518")).toBeNull();
    expect(parseSaudiIban("SA0380000000608010167518")).toBeNull();
    expect(getSaudiIbanBankCode("not an iban")).toBeNull();
  });
});
