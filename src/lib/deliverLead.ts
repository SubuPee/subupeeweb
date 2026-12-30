import "server-only";
import { templates, wizard } from "@/data/siteData";
import { greeting, hail } from "./greeting";
import { leadEmail } from "./leadEmail";
import type { Lead } from "./leadSchema";
import type { Meeting } from "./meeting";
import { meetingEmail } from "./meetingEmail";
import { mailReady, sendMail, type Mail } from "./mailer";
import { createRateLimit } from "./rateLimit";
import { markNotEmailed, recordEnquiry } from "./studio/enquiries";
import { VIEWED } from "./studio/labels";

const nameOf = (list: { id: string; name: string }[], id?: string) => list.find((x) => x.id === id)?.name ?? "";

/** Label and value pairs, in the order they appear in the email. */
function describe(lead: Lead): [string, string][] {
  const rows: [string, string][] = [["Name", lead.name], ["Email", lead.email], ["Company / store", lead.company], ["Phone / WhatsApp", lead.phone]];
  if (lead.leadType === "project") {
    rows.push(
      ["Path", nameOf(wizard.paths, lead.path)],
      ["Platforms & modules", lead.modules.map((m) => nameOf(wizard.modules, m)).join(", ")],
      ["Template", nameOf(templates, lead.template)], ["Similar to", lead.reference],
      ["Timeline", lead.timeline], ["Budget", lead.budget],
    );
  } else if (lead.leadType === "booking") rows.push(["Requested time", lead.slot], ["Time zone", lead.timezone]);
  else if (lead.leadType === "access") rows.push(["Asked for", lead.topic]);
  else if (lead.leadType === "careers") rows.push(["Does", lead.role], ["Link to their work", lead.link]);
  if (lead.leadType !== "careers") rows.push([VIEWED, lead.currency]);
  rows.push(["Notes", lead.notes]);
  return rows.filter(([, v]) => v);
}

/** Every form lands here unless LEADS_TO_EMAIL says otherwise. */
const INBOX = "subupee@gmail.com";

const SUBJECT = { project: "New project brief", booking: "Discovery call request", access: "Access request", blueprint_download: "Blueprint download", careers: "Careers message" };

async function post(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
}

/** Sends the lead to every configured channel and saves it in the studio. True when at least one of them accepted it. */
export async function deliverLead(lead: Lead, meeting: Meeting | "busy" | null): Promise<boolean> {
  const { LEADS_TO_EMAIL, LEADS_WEBHOOK_URL } = process.env;
  const form = SUBJECT[lead.leadType];
  const received = `${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} IST`;
  const rows = describe(lead);
  const text = [["Form", form], ...rows, ["Received", received]].map(([k, v]) => `${k}: ${v}`).join("\n");
  const jobs: Promise<void>[] = [];
  // Name, email, company, phone and notes have their own columns in the studio.
  const own = new Set(["Name", "Email", "Company / store", "Phone / WhatsApp", "Notes"]);
  const saving = recordEnquiry(lead, rows.filter(([k]) => !own.has(k)));

  if (mailReady) {
    jobs.push(sendMail({ to: LEADS_TO_EMAIL || INBOX, replyTo: lead.email, subject: `${lead.trap ? "[Possible spam] " : ""}${form}: ${lead.name.replace(/\s+/g, " ")}`, text, html: leadEmail(lead, form, rows, received, meeting) }));
  }
  if (LEADS_WEBHOOK_URL) {
    const { trap: _trap, ...data } = lead;
    jobs.push(post(LEADS_WEBHOOK_URL, { ...data, summary: text, receivedAt: new Date().toISOString() }));
  }
  if (!jobs.length) {
    const id = await saving;
    if (id) { await markNotEmailed(id); return true; }
    if (process.env.NODE_ENV === "production") {
      console.error("[leads] No delivery channel is set up. See .env.example.");
      return false;
    }
    console.info(`[leads] No delivery channel set, printing instead (development only)\n${text}`);
    return true;
  }
  const results = await Promise.allSettled(jobs);
  results.forEach((r) => { if (r.status === "rejected") console.error("[leads] Delivery failed:", reason(r.reason)); });
  // If mail is down the studio still has it, marked as not emailed.
  const id = await saving, mailed = mailReady && results[0].status === "fulfilled";
  if (id && !mailed) await markNotEmailed(id);
  return Boolean(id) || results.some((r) => r.status === "fulfilled");
}

/** The inbox behind an address: "a.b+x@gmail.com" and "ab@gmail.com" are the same one. */
function inboxOf(email: string) {
  const [name, host] = email.toLowerCase().split("@");
  const user = name.split("+")[0];
  return /^(gmail|googlemail)\.com$/.test(host) ? `${user.replace(/\./g, "")}@gmail.com` : `${user}@${host}`;
}
// At most two an hour to one inbox, so the form cannot be used to flood somebody or our calendar, and
// sixty an hour in all, so an attack with many addresses cannot use up the mailbox's daily limit.
const greeted = createRateLimit(2, 60 * 60_000);
const greetedAll = createRateLimit(60, 60 * 60_000);
export const mayGreet = (lead: Lead) => mailReady && !lead.trap && !greeted(inboxOf(lead.email)) && !greetedAll("all");

/** Mail servers quote the address they refuse; personal details stay out of the logs. */
const reason = (e: unknown) => (e instanceof Error ? e.message : String(e)).replace(/[^\s<>"']+@[^\s<>"',;:]+/g, "[address]");

/**
 * Thanks the visitor by email. A booked call also gets a second email with its Google Meet link; true when
 * that one went out. Failures are only logged: their details have already reached the studio.
 */
export async function greetVisitor(lead: Lead, meeting: Meeting | null): Promise<boolean> {
  const send = async (what: string, mail: Mail) => {
    try { await sendMail(mail); return true; }
    catch (e) { console.error(`[leads] ${what} not sent:`, reason(e)); return false; }
  };
  // Together, because the visitor is waiting.
  const [, linkSent] = await Promise.all([
    send("Greeting", greeting(lead, Boolean(meeting))),
    meeting ? send("Google Meet email", meetingEmail(lead.email, hail(lead.name), meeting)) : false,
  ]);
  return linkSent;
}
