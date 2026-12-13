import { describe, expect, it } from "vitest";
import {
  hasArabicDigits,
  toEasternArabicDigits,
  toWesternDigits,
} from "../src/index.js";

describe("toWesternDigits", () => {
  it("converts Eastern Arabic digits", () => {
    expect(toWesternDigits("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
  });

  it("converts Extended Arabic-Indic digits", () => {
    expect(toWesternDigits("۰۱۲۳۴۵۶۷۸۹")).toBe("0123456789");
  });

  it("leaves Western digits and other characters untouched", () => {
    expect(toWesternDigits("SA03-8000 x")).toBe("SA03-8000 x");
    expect(toWesternDigits("")).toBe("");
  });

  it("converts mixed input", () => {
    expect(toWesternDigits("رقم ٠٥٥ و 123")).toBe("رقم 055 و 123");
  });
});

describe("toEasternArabicDigits", () => {
  it("converts Western digits", () => {
    expect(toEasternArabicDigits("0123456789")).toBe("٠١٢٣٤٥٦٧٨٩");
  });

  it("normalises Extended Arabic-Indic to Eastern Arabic", () => {
    expect(toEasternArabicDigits("۰۱۲۳")).toBe("٠١٢٣");
  });

  it("leaves non-digits untouched and round-trips", () => {
    const original = "055-123 4567";
    expect(toWesternDigits(toEasternArabicDigits(original))).toBe(original);
    expect(toEasternArabicDigits("")).toBe("");
  });
});

describe("hasArabicDigits", () => {
  it("detects Eastern and Extended digits", () => {
    expect(hasArabicDigits("a٥b")).toBe(true);
    expect(hasArabicDigits("a۵b")).toBe(true);
  });

  it("is false for Western-only or empty input", () => {
    expect(hasArabicDigits("0551234567")).toBe(false);
    expect(hasArabicDigits("")).toBe(false);
  });
});
