import { describe, expect, it } from "vitest";
import {
  isPredominantlyArabic,
  normalizeArabicForSearch,
  normalizeArabicText,
  removeTatweel,
  stripArabicDiacritics,
} from "../src/arabic-text.js";

describe("normalizeArabicText", () => {
  it("strips diacritics, unifies alef and westernises digits", () => {
    expect(normalizeArabicText("ٱلسَّلَامُ عَلَيْكُم ١٢٣")).toBe("السلام عليكم 123");
  });
  it("keeps teh marbuta by default, folds it on request", () => {
    expect(normalizeArabicText("مدرسةٌ كبيرة")).toBe("مدرسة كبيرة");
    expect(normalizeArabicText("مدرسةٌ كبيرة", { tehMarbutaToHeh: true })).toBe("مدرسه كبيره");
  });
  it("folds alef maksura and tatweel, collapses whitespace", () => {
    expect(normalizeArabicText("  علىٰ   الشاطئ  ")).toBe("علي الشاطئ");
    expect(removeTatweel("الســـلام")).toBe("السلام");
  });
  it("can keep diacritics and eastern digits", () => {
    expect(normalizeArabicText("سَلَام 123", { stripDiacritics: false, digits: "eastern" })).toBe("سَلَام ١٢٣");
  });
  it("folds presentation forms via NFKC", () => {
    expect(normalizeArabicText("ﷲ")).toBe("الله");
  });
});

describe("normalizeArabicForSearch", () => {
  it("maps spelling variants to one key", () => {
    expect(normalizeArabicForSearch("إسلامةٌ")).toBe(normalizeArabicForSearch("اسلامه"));
  });
});

describe("helpers", () => {
  it("stripArabicDiacritics only removes marks", () => {
    expect(stripArabicDiacritics("بِسْمِ")).toBe("بسم");
  });
  it("isPredominantlyArabic is a letter-count heuristic", () => {
    expect(isPredominantlyArabic("مرحبا بالعالم hello")).toBe(true);
    expect(isPredominantlyArabic("hello world مرحبا")).toBe(false);
    expect(isPredominantlyArabic("12345 !!!")).toBe(false);
  });
});
