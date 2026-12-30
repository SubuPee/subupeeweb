import "server-only";
import { currencies } from "@/data/siteData";
import { VIEWED, type DocStatus, type Part } from "./labels";
import { requireUser } from "./auth";
import { query, tx } from "./db";
import { addDays, docNumber, financialYear, missing, today, totals, type DocData, type Item, type Kind, type Settings } from "./gst";
import { getEnquiry } from "./enquiries";
import { getSettings } from "./settings";

/** `seller` is copied in when the number is given, so later changes in Settings never alter an old invoice. */
type Saved = DocData & { seller?: Settings };
export type Doc = { id: string; kind: Kind; number: string | null; status: DocStatus; data: Saved; issued_on: string | null; due_on: string | null; enquiry_id: string | null; quote_id: string | null; project_id: string | null; mailed_to: string; mailed_at: Date | null; updated_at: Date };
const COLUMNS = "id, kind, number, status, data, issued_on::text, due_on::text, enquiry_id, quote_id, project_id, mailed_to, mailed_at, updated_at";

export async function listDocuments(kind: Kind) {
  await requireUser();
  return query<Doc>(`select ${COLUMNS} from documents where kind = $1 order by number is null desc, issued_on desc, number desc, updated_at desc limit 500`, [kind]);
}
export async function getDocument(id: string) {
  await requireUser();
  const [row] = await query<Doc>(`select ${COLUMNS} from documents where id = $1`, [id]);
  return row ?? null;
}

const blankItem = (s: Settings): Item => ({ text: "", sac: s.sac, qty: 100, rate: 0, gst: s.gst });
export async function createDocument(kind: Kind, enquiryId?: string): Promise<string> {
  const s = await getSettings(), from = enquiryId ? await getEnquiry(enquiryId) : null;
  const data: DocData = {
    client: { name: printable(from?.company || from?.name || ""), email: from?.email ?? "", address: "", india: true, country: "", state: "", gstin: "" },
    currency: currencies.find((c) => c.code === from?.details.find(([k]) => k === VIEWED)?.[1])?.code ?? "INR", items: [blankItem(s)], discount: 0, exportTax: s.lut ? "lut" : "igst", fx: 0,
    days: kind === "quote" ? s.validDays : s.dueDays, notes: kind === "quote" ? s.quoteTerms : s.invoiceTerms, ref: "",
  };
  const [row] = await query<{ id: string }>("insert into documents (kind, data, enquiry_id) values ($1, $2, $3) returning id", [kind, data, from?.id ?? null]);
  return row.id;
}
/** Names from the forms can use any alphabet; the PDF cannot. */
const printable = (s: string) => s.replace(/[^\x20-\x7e\u00a0-\u00ff\u2018\u2019]/g, "").trim();

/** Only drafts change. False when it already has a number. */
export async function saveDraft(id: string, data: DocData): Promise<boolean> {
  await requireUser();
  return (await query("update documents set data = $2, updated_at = now() where id = $1 and status = 'draft' returning id", [id, data])).length > 0;
}
export async function deleteDraft(id: string): Promise<boolean> {
  await requireUser();
  return (await query("delete from documents where id = $1 and status = 'draft' returning id", [id])).length > 0;
}

/** Gives the draft its number and date and locks it. The number is only used up when everything succeeds. */
export async function issue(id: string): Promise<{ number: string } | { problems: string[] }> {
  const s = await getSettings();
  return tx(async (c) => {
    const { rows: [d] } = await c.query<{ kind: Kind; data: DocData; status: string }>("select kind, data, status from documents where id = $1 for update", [id]);
    if (!d || d.status !== "draft") return { problems: ["This one already has its number."] };
    const problems = missing(d.kind, d.data, s);
    if (problems.length) return { problems };
    const date = today(), year = financialYear(date);
    const { rows: [n] } = await c.query<{ last: number }>("insert into counters (kind, year, last) values ($1, $2, 1) on conflict (kind, year) do update set last = counters.last + 1 returning last", [d.kind, year]);
    const number = docNumber(d.kind, year, n.last);
    await c.query("update documents set number = $2, status = 'sent', data = $3, issued_on = $4, due_on = $5, updated_at = now() where id = $1", [id, number, { ...d.data, seller: s }, date, addDays(date, d.data.days)]);
    return { number };
  });
}
export async function setStatus(id: string, kind: Kind, status: DocStatus) {
  await requireUser();
  await query("update documents set status = $3, updated_at = now() where id = $1 and kind = $2 and status not in ('draft', 'cancelled')", [id, kind, status]);
}

export async function markMailed(id: string, to: string) {
  await requireUser();
  await query("update documents set mailed_to = $2, mailed_at = now() where id = $1", [id, to]);
}

/** A fresh draft with the same contents, to correct or repeat a numbered one. */
export async function copyDocument(id: string): Promise<string | null> {
  const d = await getDocument(id);
  if (!d) return null;
  const { seller: _old, ...data } = d.data;
  const [row] = await query<{ id: string }>("insert into documents (kind, data, enquiry_id, quote_id) values ($1, $2, $3, $4) returning id", [d.kind, data, d.enquiry_id, d.quote_id]);
  return row.id;
}

/** Splits an amount 40/30/30. The last part is what remains, so the three always add up. */
export function share(n: number, part: Part) {
  const a = Math.round(n * 0.4), b = Math.round(n * 0.3);
  return { all: n, kickoff: a, demo: b, handover: n - a - b }[part];
}
const STEP: Record<Part, string> = { all: "", kickoff: "Kickoff, 40%", demo: "Staging demo, 30%", handover: "Handover, 30%" };

/** An invoice draft for all or one step of a numbered quote. */
export async function invoiceFrom(id: string, part: Part): Promise<string | null> {
  const d = await getDocument(id), s = await getSettings();
  if (!d || d.kind !== "quote" || !d.number || d.status === "cancelled") return null;
  const { seller, ...data } = d.data, t = totals(data, seller?.state ?? s.state);
  // One line for each line of the quote, at its price after the discount, so tax rates stay correct.
  const items = part === "all" ? data.items.map((x) => ({ ...x, sac: x.sac || s.sac }))
    : t.lines.map((l) => ({ text: `${STEP[part]}: ${l.text}`.slice(0, 500), sac: l.sac || s.sac, qty: 100, rate: share(l.taxable, part), gst: l.gst }));
  const invoice: DocData = { ...data, items, discount: part === "all" ? data.discount : 0, days: s.dueDays, notes: s.invoiceTerms, ref: `Quote ${d.number}` };
  const [row] = await query<{ id: string }>("insert into documents (kind, data, enquiry_id, quote_id) values ('invoice', $1, $2, $3) returning id", [invoice, d.enquiry_id, d.id]);
  return row.id;
}
