import "server-only";
import nodemailer from "nodemailer";
import { site } from "@/data/siteData";

export type Mail = { to: string; replyTo: string; subject: string; text: string; html?: string; icalEvent?: { method: string; filename: string; content: string }; attachments?: { filename: string; content: Buffer; contentType: string }[] };

const user = process.env.SMTP_USER || "subupee@gmail.com";
// Google shows app passwords in groups of four; the spaces are not part of them.
const pass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s/g, "");
const port = Number(process.env.SMTP_PORT) || 465;

const { GOOGLE_MEET_SCRIPT_URL: scriptUrl, GOOGLE_MEET_SCRIPT_SECRET: scriptSecret } = process.env;

export const mailReady = Boolean(pass || (scriptUrl && scriptSecret));

/** Through the script in the studio's Google account (scripts/google-meet.gs), so no mailbox password is needed. */
async function sendByScript({ to, replyTo, subject, text, html, icalEvent, attachments = [] }: Mail) {
  const files = attachments.map((a) => ({ name: a.filename, type: a.contentType, data: a.content.toString("base64") }));
  if (icalEvent) files.push({ name: icalEvent.filename, type: `text/calendar; method=${icalEvent.method}`, data: Buffer.from(icalEvent.content).toString("base64") });
  const res = await fetch(scriptUrl!, {
    method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(18_000),
    body: JSON.stringify({ secret: scriptSecret, mail: { to, replyTo, subject, body: text, htmlBody: html, name: site.legalName, files } }),
  });
  const data = (await res.json()) as { sent?: boolean; error?: string };
  if (!data.sent) throw new Error(data.error || "the script did not send it");
}

let transport: ReturnType<typeof nodemailer.createTransport> | undefined;

/**
 * Sends from the studio's own mailbox: by the Google script when it is set up, else (or if that fails) by
 * SMTP with the app password. Throws when neither accepts it.
 */
export async function sendMail(mail: Mail) {
  if (scriptUrl && scriptSecret) {
    try { return await sendByScript(mail); }
    catch (e) {
      if (!pass) throw e;
      console.error("[mail] The Google script did not send it, trying SMTP:", e instanceof Error ? e.message : e);
    }
  }
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com", port, secure: port === 465, requireTLS: true,
    auth: { user, pass }, connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 12000,
  });
  await transport.sendMail({ from: { name: site.legalName, address: user }, ...mail });
}
