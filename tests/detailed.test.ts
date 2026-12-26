import { describe, expect, it } from "vitest";
import {
  isValidSaudiShortAddress,
  maskSaudiIban,
  maskSaudiId,
  maskSaudiMobile,
  maskSaudiVat,
  normalizeSaudiShortAddress,
  parseSaudiShortAddress,
  validateSaudiCrDetailed,
  validateSaudiIbanDetailed,
  validateSaudiIdDetailed,
  validateSaudiMobileDetailed,
  validateSaudiShortAddressDetailed,
  validateSaudiVatDetailed,
} from "../src/index.js";

describe("short address", () => {
  it("normalises case, spacing and Arabic digits", () => {
    expect(normalizeSaudiShortAddress("rrrd 2929")).toBe("RRRD2929");
    expect(normalizeSaudiShortAddress("RAGI٢٩٢٩")).toBe("RAGI2929");
    expect(isValidSaudiShortAddress("RRRD2929")).toBe(true);
    expect(parseSaudiShortAddress("rrrd-2929")).toEqual({
      code: "RRRD2929", letters: "RRRD", buildingNumber: "2929",
    });
  });
  it("rejects misshapen codes", () => {
    expect(normalizeSaudiShortAddress("RRR2929")).toBeNull();
    expect(normalizeSaudiShortAddress("2929RRRD")).toBeNull();
    expect(normalizeSaudiShortAddress("RRRD292")).toBeNull();
  });
});

describe("detailed validators", () => {
  it("iban distinguishes checksum from shape", () => {
    expect(validateSaudiIbanDetailed("SA03 8000 0000 6080 1016 7519"))
      .toEqual({ valid: true, value: "SA0380000000608010167519" });
    expect(validateSaudiIbanDetailed("SA0380000000608010167518"))
      .toMatchObject({ valid: false, code: "invalid-checksum" });
    expect(validateSaudiIbanDetailed("AE0380000000608010167519"))
      .toMatchObject({ valid: false, code: "invalid-prefix" });
    expect(validateSaudiIbanDetailed("SA038000"))
      .toMatchObject({ valid: false, code: "invalid-length" });
    expect(validateSaudiIbanDetailed(42))
      .toMatchObject({ valid: false, code: "not-a-string" });
    expect(validateSaudiIbanDetailed("  "))
      .toMatchObject({ valid: false, code: "empty" });
  });
  it("mobile explains landline and country-code mistakes", () => {
    expect(validateSaudiMobileDetailed("٠٥٥ ١٢٣ ٤٥٦٧"))
      .toEqual({ valid: true, value: "+966551234567" });
    expect(validateSaudiMobileDetailed("0112345678"))
      .toMatchObject({ valid: false, code: "invalid-prefix" });
    expect(validateSaudiMobileDetailed("+971551234567"))
      .toMatchObject({ valid: false, code: "invalid-prefix" });
    expect(validateSaudiMobileDetailed("055123"))
      .toMatchObject({ valid: false, code: "invalid-length" });
  });
  it("id, cr, vat and short address carry reasons", () => {
    expect(validateSaudiIdDetailed("2012345678"))
      .toEqual({ valid: true, value: { digits: "2012345678", kind: "resident" } });
    expect(validateSaudiIdDetailed("3012345678"))
      .toMatchObject({ valid: false, code: "invalid-prefix" });
    expect(validateSaudiCrDetailed("0123456789"))
      .toMatchObject({ valid: false, code: "invalid-prefix" });
    expect(validateSaudiVatDetailed("310122393500004"))
      .toMatchObject({ valid: false, code: "invalid-suffix" });
    expect(validateSaudiShortAddressDetailed("RRRD29"))
      .toMatchObject({ valid: false, code: "invalid-length" });
    expect(validateSaudiShortAddressDetailed("2929RRRD"))
      .toMatchObject({ valid: false, code: "invalid-format" });
  });
});

describe("masking", () => {
  it("keeps a recognisable edge and hides the middle", () => {
    expect(maskSaudiIban("SA03 8000 0000 6080 1016 7519")).toContain("SA03");
    expect(maskSaudiIban("SA03 8000 0000 6080 1016 7519")).toContain("7519");
    expect(maskSaudiIban("SA03 8000 0000 6080 1016 7519")).not.toContain("6080");
    expect(maskSaudiId("1012345678")).toBe("1•••••••78");
    expect(maskSaudiMobile("0551234567")).toBe("+9665••••••67");
    expect(maskSaudiVat("310122393500003")).toBe("310•••••••••003");
  });
  it("returns null for misshapen input instead of masking it", () => {
    expect(maskSaudiId("123")).toBeNull();
    expect(maskSaudiMobile("0112345678")).toBeNull();
    expect(maskSaudiIban("not an iban")).toBeNull();
  });
});
