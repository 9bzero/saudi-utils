import { describe, expect, it } from "vitest";
import {
  formatSaudiMobile,
  isValidSaudiMobile,
  normalizeSaudiMobile,
  parseSaudiMobile,
} from "../src/index.js";

describe("normalizeSaudiMobile", () => {
  it.each([
    "0551234567",
    "551234567",
    "966551234567",
    "+966551234567",
    "00966551234567",
    "055 123 4567",
    "055-123-4567",
    "(055) 123 4567",
    "+966 55 123 4567",
    "٠٥٥١٢٣٤٥٦٧",
  ])("normalises %s to E.164", (input) => {
    expect(normalizeSaudiMobile(input)).toBe("+966551234567");
  });

  it("rejects landlines, short/long numbers and other countries", () => {
    expect(normalizeSaudiMobile("0112345678")).toBeNull(); // Riyadh landline shape
    expect(normalizeSaudiMobile("055123456")).toBeNull(); // too short
    expect(normalizeSaudiMobile("05512345678")).toBeNull(); // too long
    expect(normalizeSaudiMobile("+971551234567")).toBeNull(); // UAE
    expect(normalizeSaudiMobile("+966111234567")).toBeNull(); // not mobile prefix
    expect(normalizeSaudiMobile("0451234567")).toBeNull();
    expect(normalizeSaudiMobile("")).toBeNull();
    expect(normalizeSaudiMobile("055123456a")).toBeNull();
  });
});

describe("isValidSaudiMobile / parseSaudiMobile", () => {
  it("validates and parses", () => {
    expect(isValidSaudiMobile("0500000000")).toBe(true);
    expect(isValidSaudiMobile("0599999999")).toBe(true);
    expect(isValidSaudiMobile("12345")).toBe(false);
    expect(parseSaudiMobile("0551234567")).toEqual({
      countryCode: "966",
      subscriberNumber: "551234567",
      e164: "+966551234567",
      national: "0551234567",
    });
    expect(parseSaudiMobile("nope")).toBeNull();
  });
});

describe("formatSaudiMobile", () => {
  it("formats in each style", () => {
    expect(formatSaudiMobile("0551234567")).toBe("+966551234567");
    expect(formatSaudiMobile("0551234567", "e164")).toBe("+966551234567");
    expect(formatSaudiMobile("0551234567", "international")).toBe(
      "+966 55 123 4567",
    );
    expect(formatSaudiMobile("+966551234567", "national")).toBe("055 123 4567");
  });

  it("returns null for invalid input", () => {
    expect(formatSaudiMobile("0112345678", "national")).toBeNull();
  });
});
