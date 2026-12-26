import { z } from "zod";
import { currencies, type Currency } from "@/data/siteData";

/**
 * Money and GST for quotes and invoices. Used by the editor, the server and the PDF, so all three always
 * agree. Amounts are whole paise (or cents), never fractions. An accountant should confirm the rules.
 */
export const STATES: Record<string, string> = {
  "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab", "04": "Chandigarh", "05": "Uttarakhand", "06": "Haryana", "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh", "10": "Bihar",
  "11": "Sikkim", "12": "Arunachal Pradesh", "13": "Nagaland", "14": "Manipur", "15": "Mizoram", "16": "Tripura", "17": "Meghalaya", "18": "Assam", "19": "West Bengal", "20": "Jharkhand", "21": "Odisha",
  "22": "Chhattisgarh", "23": "Madhya Pradesh", "24": "Gujarat", "26": "Dadra and Nagar Haveli and Daman and Diu", "27": "Maharashtra", "29": "Karnataka", "30": "Goa", "31": "Lakshadweep", "32": "Kerala",
  "33": "Tamil Nadu", "34": "Puducherry", "35": "Andaman and Nicobar Islands", "36": "Telangana", "37": "Andhra Pradesh", "38": "Ladakh",
};
export const RATES = [0, 5, 12, 18, 28, 40];

/** Checks the shape of a GSTIN and its last character, which is worked out from the other fourteen. */
export function gstinOk(v: string) {
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(v) || !STATES[v.slice(0, 2)]) return false;
  const set = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const sum = [...v.slice(0, 14)].reduce((s, c, i) => { const p = set.indexOf(c) * (i % 2 ? 2 : 1); return s + Math.floor(p / 36) + (p % 36); }, 0);
  return set[(36 - (sum % 36)) % 36] === v[14];
}

/* ---------- What gets saved ---------- */
const line = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters.`);
// The PDF font covers Latin letters. Anything else would print as empty boxes, so say so instead.
const plain = (max: number) => line(max).transform((s) => s.replace(/\r\n/g, "\n").replace(/₹\s?/g, "Rs ").replace(/\t/g, " "))
  .refine((s) => /^[\n\x20-\x7e\u00a0-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026€]*$/.test(s), "The PDF can only print English and Western European letters.");
const gstin = z.string().trim().toUpperCase().max(15).refine((v) => !v || gstinOk(v), "This GSTIN has a mistake. Check each character.");
const state = z.string().refine((v) => !v || v in STATES, "Choose a state.");
const day = z.coerce.number().int().min(0).max(365);

export const settingsSchema = z.object({
  name: plain(120).refine((v) => v.length > 1, "Enter the business name."), address: plain(400), email: plain(200), phone: plain(40), gstin, state,
  lut: plain(60), sac: z.string().trim().regex(/^(\d{4}|\d{6}|\d{8})?$/, "Use 4, 6 or 8 digits."), gst: z.coerce.number().refine((n) => RATES.includes(n)),
  bank: plain(600), quoteTerms: plain(1500), invoiceTerms: plain(1500), dueDays: day, validDays: day,
}).refine((s) => !s.gstin || !s.state || s.gstin.startsWith(s.state), { path: ["state"], message: "The first two digits of your GSTIN belong to another state." });
export type Settings = z.output<typeof settingsSchema>;

export const itemSchema = z.object({
  text: plain(500), sac: z.string().trim().regex(/^(\d{4}|\d{6}|\d{8})?$/, "Use 4, 6 or 8 digits."),
  /** Hundredths, so 1.5 hours is 150. */
  qty: z.number().int().min(1, "Enter a quantity.").max(1_000_000_00),
  rate: z.number().int().min(0).max(100_000_000_00), gst: z.number().refine((n) => RATES.includes(n)),
// Keeps every sum small enough to be exact.
}).refine((x) => x.qty * x.rate <= 1e13, "One line cannot be more than 100 crore.");
export const docSchema = z.object({
  client: z.object({ name: plain(160), email: plain(200), address: plain(400), india: z.boolean(), country: plain(60), state, gstin }),
  currency: z.enum(currencies.map((c) => c.code)), items: z.array(itemSchema).min(1).max(40),
  /** Hundredths of a percent. */
  discount: z.number().int().min(0).max(100_00),
  exportTax: z.enum(["lut", "igst"]),
  /** Rupees for one unit of the currency, in ten-thousandths. 0: not given. */
  fx: z.number().int().min(0).max(10_000_0000),
  days: day, notes: plain(1500), ref: plain(200),
});
export type DocData = z.output<typeof docSchema>;
export type Item = DocData["items"][number];
export type Kind = "quote" | "invoice";

/* ---------- The arithmetic ---------- */
export type TaxMode = "split" | "igst" | "lut";
/** Same state: half CGST, half SGST. Other state: IGST. Abroad: no tax under a LUT, or IGST. */
export const taxMode = (d: Pick<DocData, "client" | "exportTax">, home: string): TaxMode => (d.client.india ? (d.client.state === home ? "split" : "igst") : d.exportTax);

export function totals(d: Pick<DocData, "client" | "exportTax" | "items" | "discount">, home: string) {
  const mode = taxMode(d, home);
  const lines = d.items.map((x) => {
    const gross = Math.round((x.qty * x.rate) / 100), taxable = gross - Math.round((gross * d.discount) / 10_000), percent = mode === "lut" ? 0 : x.gst;
    // Each half is rounded on its own, so CGST and SGST are always equal.
    const half = mode === "split" ? Math.round((taxable * percent) / 200) : 0, igst = mode === "igst" ? Math.round((taxable * percent) / 100) : 0;
    return { ...x, gross, taxable, percent, cgst: half, sgst: half, igst, total: taxable + half * 2 + igst };
  });
  const sum = (k: "gross" | "taxable" | "cgst" | "sgst" | "igst" | "total") => lines.reduce((n, l) => n + l[k], 0);
  const gross = sum("gross"), taxable = sum("taxable");
  return { mode, lines, gross, discount: gross - taxable, taxable, cgst: sum("cgst"), sgst: sum("sgst"), igst: sum("igst"), tax: sum("cgst") + sum("sgst") + sum("igst"), total: sum("total") };
}
export type Totals = ReturnType<typeof totals>;

/** Union territories without their own assembly charge UTGST in place of SGST. */
export const secondHalf = (home: string) => (["04", "26", "31", "35", "38"].includes(home) ? "UTGST" : "SGST");
export const amount = (minor: number, code: Currency, sign = true) => `${sign ? `${code} ` : ""}${(minor / 100).toLocaleString(code === "INR" ? "en-IN" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const quantity = (q: number) => (q / 100).toLocaleString("en-US", { maximumFractionDigits: 2 });

/* ---------- Dates and numbers ---------- */
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
export const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
export const niceDate = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
/** India's financial year runs from April to March: "26-27". */
export function financialYear(date: string) {
  const [y, m] = date.split("-").map(Number), start = m >= 4 ? y : y - 1;
  return `${String(start).slice(2)}-${String(start + 1).slice(2)}`;
}
/** GST allows 16 characters at most: letters, digits, "-" and "/". */
export const docNumber = (kind: Kind, year: string, n: number) => `${kind === "invoice" ? "SUB" : "QT"}/${year}/${String(n).padStart(4, "0")}`;

/** What still has to be filled in before a number is given. After that nothing can be changed. */
export function missing(kind: Kind, d: DocData, s: Settings): string[] {
  const out: string[] = [], add = (bad: boolean, text: string) => { if (bad) out.push(text); };
  add(!d.client.name, "Client name");
  add(d.items.some((x) => !x.text), "A description for every line");
  add(totals(d, s.state).total <= 0, "A price above zero");
  add(d.client.india && !d.client.state, "The client's state");
  add(!s.address, "Your address, in Settings");
  add(d.client.india && Boolean(d.client.gstin) && !d.client.gstin.startsWith(d.client.state), "A state that matches the client's GSTIN");
  if (kind === "invoice") {
    const t = totals(d, s.state);
    add(!d.client.address, "Client address");
    add(!d.client.india && !d.client.country, "The client's country");
    add(!s.gstin, "Your GSTIN, in Settings");
    add(!s.state, "Your state, in Settings");
    add(d.items.some((x) => !x.sac), "A SAC or HSN code for every line");
    add(t.mode === "lut" && !s.lut, "Your LUT number, in Settings (or choose IGST)");
    add(d.currency !== "INR" && t.tax > 0 && !d.fx, "The exchange rate, because GST is paid in rupees");
  }
  return out;
}
