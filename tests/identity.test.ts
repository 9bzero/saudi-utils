import { describe, expect, it } from "vitest";
import {
  classifySaudiId,
  isValidSaudiId,
  normalizeSaudiId,
} from "../src/index.js";

describe("Saudi identity / iqama format (shape only)", () => {
  it("accepts citizen numbers starting with 1", () => {
    expect(isValidSaudiId("1012345678")).toBe(true);
    expect(classifySaudiId("1012345678")).toBe("citizen");
    expect(normalizeSaudiId("1012345678")).toBe("1012345678");
  });

  it("accepts resident (iqama) numbers starting with 2", () => {
    expect(isValidSaudiId("2012345678")).toBe(true);
    expect(classifySaudiId("2012345678")).toBe("resident");
    expect(normalizeSaudiId("2012345678")).toBe("2012345678");
  });

  it("normalises Eastern Arabic and Extended Arabic-Indic digits", () => {
    expect(normalizeSaudiId("١٠١٢٣٤٥٦٧٨")).toBe("1012345678");
    expect(classifySaudiId("١٠١٢٣٤٥٦٧٨")).toBe("citizen");
    expect(normalizeSaudiId("۲۰۱۲۳۴۵۶۷۸")).toBe("2012345678");
    expect(classifySaudiId("۲۰۱۲۳۴۵۶۷۸")).toBe("resident");
    // Mixed digit scripts in one input.
    expect(isValidSaudiId("1٠1٢3٤5٦7٨")).toBe(true);
  });

  it("ignores spaces and hyphens as separators", () => {
    expect(normalizeSaudiId("1012 345 678")).toBe("1012345678");
    expect(normalizeSaudiId("2012-345-678")).toBe("2012345678");
    expect(classifySaudiId(" 1012345678 ")).toBe("citizen");
  });

  it("rejects other leading digits", () => {
    expect(isValidSaudiId("0012345678")).toBe(false);
    expect(isValidSaudiId("3012345678")).toBe(false);
    expect(isValidSaudiId("9012345678")).toBe(false);
    expect(classifySaudiId("3012345678")).toBeNull();
  });

  it("rejects wrong lengths", () => {
    expect(isValidSaudiId("101234567")).toBe(false); // 9
    expect(isValidSaudiId("10123456789")).toBe(false); // 11
    expect(isValidSaudiId("1")).toBe(false);
    expect(normalizeSaudiId("201234567")).toBeNull();
  });

  it("rejects letters and other separators", () => {
    expect(isValidSaudiId("101234567a")).toBe(false);
    expect(isValidSaudiId("1012.345.678")).toBe(false);
    expect(isValidSaudiId("+1012345678")).toBe(false);
    expect(classifySaudiId("abcdefghij")).toBeNull();
  });

  it("rejects empty and non-string input", () => {
    expect(isValidSaudiId("")).toBe(false);
    expect(isValidSaudiId("   ")).toBe(false);
    expect(isValidSaudiId("-")).toBe(false);
    expect(classifySaudiId("")).toBeNull();
    expect(normalizeSaudiId("")).toBeNull();
    expect(isValidSaudiId(null as unknown as string)).toBe(false);
    expect(classifySaudiId(undefined as unknown as string)).toBeNull();
    expect(normalizeSaudiId(1012345678 as unknown as string)).toBeNull();
  });
});
