import "server-only";
import { config, site } from "@/data/siteData";
import { button, C, esc, page, row, text } from "@/lib/emailKit";
import { sendMail } from "@/lib/mailer";
import { portalOn } from "./auth";
import type { Told } from "./projects";

const US = process.env.LEADS_TO_EMAIL || "subupee@gmail.com";
const clean = (s: string) => s.replace(/\s+/g, " ").trim();
const short = (s: string) => (s.length > 1200 ? `${s.slice(0, 1200)}…` : s);

function mail(to: string, subject: string, head: string, said: string, lines: string[], label = "", href = "") {
  return sendMail({
    to, replyTo: config.email, subject: clean(subject), text: [head, said, ...lines, label && `${label}: ${href}`].filter(Boolean).join("\n\n"),
    html: page(head, clean(said || lines[0] || head).slice(0, 120), [
      row({ bg: C.blue, html: `<div style="font-size:22px;line-height:1;font-weight:800;letter-spacing:-1.1px;color:#ffffff">SUBUPEE</div><div class="big" style="padding-top:34px;font-size:44px;line-height:1.05;font-weight:600;letter-spacing:-1.8px;color:#ffffff">${esc(head)}</div>` }),
      row({ bg: C.white, html: `${said ? text(esc(said).replace(/\n/g, "<br>"), `font-size:18px;color:${C.ink};padding-bottom:20px;word-break:break-word`) : ""}${lines.map((l) => text(esc(l), "padding-bottom:16px")).join("")}${label && button(label, href)}` }),
    ].join("\n"), true),
  });
}

export const invite = (to: string, project: string) => mail(to, `Your project page: ${project} | ${site.name}`, "Your project page is ready", "",
  [`You can now follow "${project}" online: each step, our updates, and your quotes and invoices.`, `Sign in with this email address (${to}). We send you a code each time, so there is no password.`], "Open your project", `${config.siteUrl}/portal`);

export const update = (to: string, id: string, project: string, said: string) => {
  const subject = `Update on ${project} | ${site.name}`, head = "There is an update for you";
  return portalOn ? mail(to, subject, head, short(said), [`This is about "${project}". You can answer on your project page or reply to this email.`], "Open your project", `${config.siteUrl}/portal/projects/${id}`)
    // Without the portal there is no page to link to, so the whole text goes in the email.
    : mail(to, subject, head, said, [`This is about "${project}". To answer, reply to this email.`]);
};

/** To us, when a client writes or answers a step. */
export const notice = (id: string, t: Told) => mail(US, `${t.project}: ${t.from} ${t.what}`, `${t.from} ${t.what}`, short(t.text),
  [`Project: ${t.project}. There may be more messages since this one.`], "Open it in the studio", `${config.siteUrl}/studio/projects/${id}`);
