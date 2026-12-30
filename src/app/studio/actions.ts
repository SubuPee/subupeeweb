"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { finishSignIn, requireUser, signOut, startSignIn } from "@/lib/studio/auth";
import { mailReady } from "@/lib/mailer";
import * as docs from "@/lib/studio/documents";
import { emailDocument } from "@/lib/studio/documentEmail";
import * as enquiries from "@/lib/studio/enquiries";
import { docSchema, settingsSchema, type DocData, type Settings } from "@/lib/studio/gst";
import { NEXT, PARTS, STATUSES, type DocStatus, type EnquiryStatus, type Part } from "@/lib/studio/labels";
import { getSettings, nextInvoice, saveSettings, skipToInvoice } from "@/lib/studio/settings";

/** Anyone can call these addresses directly, so each one checks who is asking and what was sent. */
const uuid = z.uuid();
const pick = <T extends string>(list: Record<T, unknown>) => z.enum(Object.keys(list) as [T, ...T[]]);
export type SignInState = { step: "email" | "code"; error?: string; email?: string };

/* ---------- Signing in: the only actions open to everyone ---------- */
export async function requestCode(_: SignInState, form: FormData): Promise<SignInState> {
  const email = z.email().max(200).safeParse(String(form.get("email") ?? "").trim());
  if (!email.success) return { step: "email", error: "Enter a valid email address." };
  if (!mailReady && process.env.NODE_ENV === "production") return { step: "email", error: "Email is not set up on the server, so no code can be sent." };
  const start = await startSignIn(email.data).catch((e: Error) => { console.error("[studio] Sign-in failed:", e.message); return null; });
  if (start === null) return { step: "email", error: "The database does not answer. Please try again in a minute." };
  if (start === false) return { step: "email", error: "Too many tries. Please wait an hour, or use another network." };
  // Sent after the answer, so approved and unknown addresses take the same time.
  if (start.mail) { const { mail } = start; after(() => mail().catch(() => console.error("[studio] The sign-in code could not be sent. Check GMAIL_APP_PASSWORD."))); }
  return { step: "code", email: email.data };
}
export async function checkCode(prev: SignInState, form: FormData): Promise<SignInState> {
  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  const ok = code.length === 8 && await finishSignIn(code).catch((e: Error) => { console.error("[studio] Sign-in failed:", e.message); return false; });
  if (!ok) return { ...prev, step: "code", error: "That code is wrong or no longer works. After five tries you need a new one." };
  redirect("/studio");
}
export async function leave(everywhere: boolean) {
  await signOut(everywhere === true);
  redirect("/studio/sign-in");
}

/** Someone is still using the page: checking who they are starts the idle time again. */
export async function stay() {
  await requireUser();
}

/* ---------- Enquiries ---------- */
export async function setEnquiryStatus(id: string, status: EnquiryStatus) {
  await requireUser();
  await enquiries.updateEnquiry(uuid.parse(id), { status: pick(STATUSES).parse(status) });
  refresh();
}
export async function saveNote(id: string, note: string) {
  await requireUser();
  await enquiries.updateEnquiry(uuid.parse(id), { note: z.string().max(10_000).parse(note).replace(/\u0000/g, "") });
}
export async function removeEnquiry(id: string) {
  await requireUser();
  await enquiries.deleteEnquiry(uuid.parse(id));
  redirect("/studio");
}
/** From the list: stays on it, with the same search, status and page. */
export async function removeListedEnquiry(id: string) {
  await requireUser();
  await enquiries.deleteEnquiry(uuid.parse(id));
  refresh();
}

/* ---------- Quotes and invoices ---------- */
export async function newDocument(kind: "quote" | "invoice", enquiryId?: string) {
  await requireUser();
  redirect(`/studio/documents/${await docs.createDocument(z.enum(["quote", "invoice"]).parse(kind), enquiryId ? uuid.parse(enquiryId) : undefined)}`);
}
export type SaveResult = { ok: true } | { ok: false; errors: string[] };
const problems = (e: z.ZodError) => [...new Set(e.issues.map((x) => x.message))];

export async function saveDocument(id: string, data: DocData): Promise<SaveResult> {
  await requireUser();
  const parsed = docSchema.safeParse(data);
  if (!parsed.success) return { ok: false, errors: problems(parsed.error) };
  return (await docs.saveDraft(uuid.parse(id), parsed.data)) ? { ok: true } : { ok: false, errors: ["This one already has its number and cannot be changed."] };
}
export async function issueDocument(id: string): Promise<SaveResult> {
  await requireUser();
  const r = await docs.issue(uuid.parse(id));
  if ("problems" in r) return { ok: false, errors: r.problems };
  refresh();
  return { ok: true };
}
export async function setDocumentStatus(id: string, kind: "quote" | "invoice", status: DocStatus) {
  await requireUser();
  const k = z.enum(["quote", "invoice"]).parse(kind);
  await docs.setStatus(uuid.parse(id), k, z.enum(["cancelled", ...NEXT[k]]).parse(status));
  refresh();
}
/** Sent only when asked to, to one address, with the PDF attached. */
export async function sendDocument(id: string, to: string, message: string): Promise<{ ok: boolean; note: string }> {
  await requireUser();
  const email = z.email().max(200).safeParse(String(to).trim()), said = z.string().max(3000).safeParse(message);
  if (!email.success) return { ok: false, note: "Enter one valid email address." };
  if (!said.success) return { ok: false, note: "Keep the message under 3,000 characters." };
  if (!mailReady) return { ok: false, note: "Email is not set up on the server, so nothing was sent." };
  const d = await docs.getDocument(uuid.parse(id));
  if (!d?.number || d.status === "cancelled") return { ok: false, note: "Only a quote or invoice with a number can be sent, and not a cancelled one." };
  try { await emailDocument(d, await getSettings(), email.data, said.data.replace(/\u0000/g, "").replace(/\r\n/g, "\n").trim()); }
  catch (e) { console.error("[studio] A document could not be emailed:", (e as Error).message); return { ok: false, note: `The email to ${email.data} did not go out. Please try again.` }; }
  await docs.markMailed(id, email.data).catch(() => console.error("[studio] The email went out, but its date was not saved."));
  refresh();
  return { ok: true, note: `Sent to ${email.data}.` };
}
export async function removeDraft(id: string, kind: "quote" | "invoice") {
  await requireUser();
  await docs.deleteDraft(uuid.parse(id));
  redirect(kind === "invoice" ? "/studio/invoices" : "/studio/quotes");
}
export async function copyDocument(id: string) {
  await requireUser();
  const copy = await docs.copyDocument(uuid.parse(id));
  if (copy) redirect(`/studio/documents/${copy}`);
}
export async function makeInvoice(id: string, part: Part) {
  await requireUser();
  const invoice = await docs.invoiceFrom(uuid.parse(id), pick(PARTS).parse(part));
  if (invoice) redirect(`/studio/documents/${invoice}`);
}

/* ---------- Settings ---------- */
export async function storeSettings(data: Settings, next: number): Promise<SaveResult> {
  await requireUser();
  const parsed = settingsSchema.safeParse(data);
  if (!parsed.success) return { ok: false, errors: problems(parsed.error) };
  const wanted = z.number().int().min(1).max(9999).safeParse(next);
  if (!wanted.success) return { ok: false, errors: ["The next invoice number must be between 1 and 9999."] };
  const { next: current } = await nextInvoice();
  if (wanted.data !== current && !(await skipToInvoice(wanted.data))) return { ok: false, errors: [`Invoice numbers only go up. The next one is at least ${current}.`] };
  await saveSettings(parsed.data);
  refresh();
  return { ok: true };
}
