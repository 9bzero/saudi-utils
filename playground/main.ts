import {
  formatHijriDate,
  formatSar,
  formatSaudiMobile,
  isValidSaudiCrFormat,
  isValidSaudiVatFormat,
  maskSaudiIban,
  validateSaudiIbanDetailed,
  validateSaudiIdDetailed,
  validateSaudiShortAddressDetailed,
  normalizeSaudiMobile,
  parseSaudiIban,
  toEasternArabicDigits,
  toWesternDigits,
} from "../src/index.js";

function el<T extends HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`missing #${id}`);
  return node as T;
}

function bind(inputId: string, render: (value: string) => void): void {
  const input = el<HTMLInputElement>(inputId);
  const update = () => render(input.value);
  input.addEventListener("input", update);
  update();
}

function verdict(ok: boolean, okText: string, badText: string): string {
  return ok
    ? `<span class="ok">✓ ${okText}</span>`
    : `<span class="bad">✗ ${badText}</span>`;
}

bind("iban", (value) => {
  const detailed = validateSaudiIbanDetailed(value);
  const parts = parseSaudiIban(value);
  el("iban-out").innerHTML = parts
    ? `${verdict(true, "صيغة صحيحة وmod-97 سليم", "")}<br>
       <code dir="ltr">${parts.formatted}</code><br>
       رمز البنك: <code>${parts.bankCode}</code> · مقنّع: <code dir="ltr">${maskSaudiIban(value)}</code>`
    : verdict(false, "", detailed.valid ? "" : detailed.message);
});

bind("phone", (value) => {
  const e164 = normalizeSaudiMobile(value);
  el("phone-out").innerHTML = e164
    ? `${verdict(true, "صيغة جوال سعودي صحيحة", "")}<br>
       E.164: <code dir="ltr">${e164}</code><br>
       محلي: <code dir="ltr">${formatSaudiMobile(value, "national")}</code>`
    : verdict(false, "", "ليس رقم جوال سعوديًا بصيغة معروفة");
});

bind("cr", (value) => {
  el("cr-out").innerHTML = isValidSaudiCrFormat(value)
    ? verdict(true, "الشكل مطابق (10 أرقام) — ليس تحققًا رسميًا", "")
    : verdict(false, "", "الشكل غير مطابق: يلزم 10 أرقام لا تبدأ بصفر");
});

bind("vat", (value) => {
  el("vat-out").innerHTML = isValidSaudiVatFormat(value)
    ? verdict(true, "الشكل مطابق (15 رقمًا، يبدأ وينتهي بـ3) — ليس تحققًا رسميًا", "")
    : verdict(false, "", "الشكل غير مطابق: يلزم 15 رقمًا يبدأ وينتهي بـ3");
});

bind("numerals", (value) => {
  // textContent, never innerHTML, for raw user input.
  const out = el("numerals-out");
  const western = document.createElement("code");
  western.dir = "ltr";
  western.textContent = toWesternDigits(value);
  out.replaceChildren(
    "غربية: ",
    western,
    document.createElement("br"),
    `مشرقية: ${toEasternArabicDigits(value)}`,
  );
});

el("hijri-out").textContent =
  `اليوم هجريًا: ${formatHijriDate(new Date(), { timeZone: "Asia/Riyadh" })}`;

bind("amount", (value) => {
  const amount = Number(value);
  el("sar-out").innerHTML = Number.isFinite(amount)
    ? `${formatSar(amount)}<br><span dir="ltr">${formatSar(amount, { locale: "en-SA" })}</span>`
    : verdict(false, "", "أدخل مبلغًا رقميًا");
});

bind("identity", (value) => {
  const detailed = validateSaudiIdDetailed(value);
  el("identity-out").innerHTML = detailed.valid
    ? verdict(true, detailed.value.kind === "citizen" ? "شكل هوية وطنية (يبدأ بـ1) — صيغة فقط" : "شكل إقامة (يبدأ بـ2) — صيغة فقط", "")
    : verdict(false, "", detailed.message);
});

bind("short-address", (value) => {
  const detailed = validateSaudiShortAddressDetailed(value);
  el("short-address-out").innerHTML = detailed.valid
    ? `${verdict(true, "شكل عنوان مختصر صحيح — ليس تحققًا من التسجيل", "")}<br><code dir="ltr">${detailed.value}</code>`
    : verdict(false, "", detailed.message);
});
