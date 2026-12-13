/**
 * Hijri (Umm al-Qura) date display via the platform `Intl` API.
 *
 * Uses the `islamic-umalqura` calendar built into modern browsers and
 * Node.js (full-icu). This is display conversion of a Gregorian `Date`;
 * it does not parse Hijri input, and month-start announcements by
 * official bodies can differ from the calculated calendar.
 */

export interface HijriDateParts {
  /** Day of the Hijri month, 1–30. */
  day: number;
  /** Hijri month, 1 (Muharram) – 12 (Dhu al-Hijjah). */
  month: number;
  /** Hijri year, e.g. 1448. */
  year: number;
  /** Localised month name, e.g. "رجب" or "Rajab". */
  monthName: string;
}

export interface HijriOptions {
  /** BCP 47 locale for names/digits. Default "ar-SA". */
  locale?: string;
  /**
   * IANA time zone used to decide which calendar day the instant falls
   * on. Defaults to the runtime's local zone; pass e.g. "Asia/Riyadh"
   * for deterministic results across servers.
   */
  timeZone?: string;
}

function assertValidDate(date: Date): void {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new RangeError("Invalid Date");
  }
}

/**
 * Convert a Gregorian date to its Umm al-Qura Hijri parts.
 *
 * @example
 * toHijriParts(new Date("2026-12-13T12:00:00Z"), { timeZone: "UTC" })
 * // { day: 4, month: 7, year: 1448, monthName: "رجب" }
 */
export function toHijriParts(
  date: Date,
  options: HijriOptions = {},
): HijriDateParts {
  assertValidDate(date);
  const locale = options.locale ?? "ar-SA";
  const numeric = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    day: "numeric",
    month: "numeric",
    year: "numeric",
    ...(options.timeZone ? { timeZone: options.timeZone } : {}),
  });
  const parts = Object.fromEntries(
    numeric
      .formatToParts(date)
      .filter((p) => p.type === "day" || p.type === "month" || p.type === "year")
      .map((p) => [p.type, Number.parseInt(p.value, 10)]),
  );

  const monthName = new Intl.DateTimeFormat(
    `${locale}-u-ca-islamic-umalqura`,
    {
      month: "long",
      ...(options.timeZone ? { timeZone: options.timeZone } : {}),
    },
  ).format(date);

  return {
    day: parts.day!,
    month: parts.month!,
    year: parts.year!,
    monthName,
  };
}

/**
 * Format a Gregorian date as a Hijri date string.
 * Default: long Arabic form, e.g. "٤ رجب ١٤٤٨ هـ".
 * Pass `locale: "en-SA"` for e.g. "4 Rajab 1448 AH".
 */
export function formatHijriDate(
  date: Date,
  options: HijriOptions & { dateStyle?: "full" | "long" | "medium" | "short" } = {},
): string {
  assertValidDate(date);
  const locale = options.locale ?? "ar-SA";
  return new Intl.DateTimeFormat(`${locale}-u-ca-islamic-umalqura`, {
    dateStyle: options.dateStyle ?? "long",
    ...(options.timeZone ? { timeZone: options.timeZone } : {}),
  }).format(date);
}
