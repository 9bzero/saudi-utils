import { describe, expect, it } from "vitest";
import { formatHijriDate, formatSar, toHijriParts } from "../src/index.js";

describe("Hijri (Umm al-Qura) conversion", () => {
  // Noon UTC + explicit time zone keeps these deterministic on any machine.
  const date = new Date("2026-12-13T12:00:00Z");

  it("converts to Hijri parts", () => {
    expect(toHijriParts(date, { timeZone: "UTC" })).toEqual({
      day: 4,
      month: 7,
      year: 1448,
      monthName: "رجب",
    });
    expect(toHijriParts(date, { timeZone: "UTC", locale: "en-SA" }).monthName).toBe(
      "Rajab",
    );
  });

  it("converts a known Ramadan start", () => {
    // 1 Ramadan 1447 AH fell on 18 February 2026 (Umm al-Qura calendar).
    const parts = toHijriParts(new Date("2026-02-18T12:00:00Z"), {
      timeZone: "UTC",
    });
    expect(parts).toMatchObject({ day: 1, month: 9, year: 1447 });
  });

  it("formats long Arabic and English forms", () => {
    expect(formatHijriDate(date, { timeZone: "UTC" })).toContain("رجب");
    expect(formatHijriDate(date, { timeZone: "UTC" })).toContain("١٤٤٨");
    expect(formatHijriDate(date, { timeZone: "UTC", locale: "en-SA" })).toContain(
      "Rajab",
    );
    expect(formatHijriDate(date, { timeZone: "UTC", locale: "en-SA" })).toContain(
      "1448",
    );
  });

  it("respects the time zone at day boundaries", () => {
    const lateUtc = new Date("2026-12-13T22:30:00Z"); // already next day in Riyadh
    expect(toHijriParts(lateUtc, { timeZone: "UTC" }).day).toBe(4);
    expect(toHijriParts(lateUtc, { timeZone: "Asia/Riyadh" }).day).toBe(5);
  });

  it("throws RangeError on an invalid date", () => {
    expect(() => toHijriParts(new Date("not a date"))).toThrow(RangeError);
    expect(() => formatHijriDate(new Date(NaN))).toThrow(RangeError);
  });
});

describe("formatSar", () => {
  it("formats en-SA with SAR and two decimals", () => {
    expect(formatSar(1234.5, { locale: "en-SA" })).toBe("SAR 1,234.50");
    expect(formatSar(0, { locale: "en-SA" })).toBe("SAR 0.00");
    expect(formatSar(-50, { locale: "en-SA" })).toContain("50.00");
  });

  it("formats ar-SA with Arabic digits and the riyal sign", () => {
    const formatted = formatSar(1234.5);
    expect(formatted).toContain("١");
    expect(formatted).toContain("ر.س.");
  });

  it("supports zero decimals and rounding", () => {
    expect(formatSar(99.6, { locale: "en-SA", decimals: 0 })).toBe("SAR 100");
    expect(formatSar(1.005, { locale: "en-SA" })).toMatch(/^SAR 1\.0[01]$/);
  });

  it("throws RangeError on non-finite amounts", () => {
    expect(() => formatSar(Number.NaN)).toThrow(RangeError);
    expect(() => formatSar(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});
