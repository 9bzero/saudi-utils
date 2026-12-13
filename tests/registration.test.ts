import { describe, expect, it } from "vitest";
import {
  isValidSaudiCrFormat,
  isValidSaudiVatFormat,
  normalizeSaudiCr,
  normalizeSaudiVat,
} from "../src/index.js";

describe("Commercial Registration format (shape only)", () => {
  it("accepts 10-digit numbers across region prefixes", () => {
    expect(isValidSaudiCrFormat("1010123456")).toBe(true);
    expect(isValidSaudiCrFormat("1110123456")).toBe(true);
    expect(isValidSaudiCrFormat("1210123456")).toBe(true);
    expect(isValidSaudiCrFormat("4030123456")).toBe(true); // other regions exist
    expect(isValidSaudiCrFormat("2050123456")).toBe(true);
  });

  it("accepts spaces, hyphens and Arabic digits when normalising", () => {
    expect(normalizeSaudiCr("1010 123456")).toBe("1010123456");
    expect(normalizeSaudiCr("١٠١٠١٢٣٤٥٦")).toBe("1010123456");
  });

  it("rejects wrong lengths, leading zero and non-digits", () => {
    expect(isValidSaudiCrFormat("101012345")).toBe(false); // 9
    expect(isValidSaudiCrFormat("10101234567")).toBe(false); // 11
    expect(isValidSaudiCrFormat("0101012345")).toBe(false);
    expect(isValidSaudiCrFormat("101012345a")).toBe(false);
    expect(isValidSaudiCrFormat("")).toBe(false);
    expect(normalizeSaudiCr("123")).toBeNull();
  });
});

describe("VAT registration format (shape only)", () => {
  it("accepts 15 digits starting and ending with 3", () => {
    expect(isValidSaudiVatFormat("310122393500003")).toBe(true);
    expect(isValidSaudiVatFormat("300000000000003")).toBe(true);
    expect(normalizeSaudiVat("3101 2239 3500 003")).toBe("310122393500003");
    expect(normalizeSaudiVat("٣١٠١٢٢٣٩٣٥٠٠٠٠٣")).toBe("310122393500003");
  });

  it("rejects wrong start, end, length or characters", () => {
    expect(isValidSaudiVatFormat("110122393500003")).toBe(false);
    expect(isValidSaudiVatFormat("310122393500004")).toBe(false);
    expect(isValidSaudiVatFormat("31012239350003")).toBe(false); // 14
    expect(isValidSaudiVatFormat("3101223935000033")).toBe(false); // 16
    expect(isValidSaudiVatFormat("31012239350000a")).toBe(false);
    expect(isValidSaudiVatFormat("")).toBe(false);
    expect(normalizeVatNull()).toBeNull();
  });
});

function normalizeVatNull() {
  return normalizeSaudiVat("310122393500004");
}
