import "server-only";
import { site } from "@/data/siteData";
import { C, esc, facts, page, row, text } from "@/lib/emailKit";
import { sendMail } from "@/lib/mailer";
import type { Doc } from "./documents";
import { amount, niceDate, totals, type Settings } from "./gst";
import { documentPdf, pdfName } from "./pdf";

/** Emails a numbered quote or invoice to the client, with the PDF attached. Throws when it is refused. */
export async function emailDocument(d: Doc, now: Settings, to: string, said: string) {
  const quote = d.kind === "quote", s = d.data.seller ?? now, kind = quote ? "quote" : "invoice";
  const head = `Your ${kind} from ${site.name}`, intro = said || `Hello,\n\nPlease find your ${kind} attached as a PDF.`;
  const lines: [string, string][] = [[quote ? "Quote number" : "Invoice number", d.number!], ["For", d.data.client.name], ["Total", amount(totals(d.data, s.state).total, d.data.currency)], ["Date", niceDate(d.issued_on!)], [quote ? "Valid until" : "Pay by", niceDate(d.due_on!)]];
  const end = "Questions? Reply to this email.";
  await sendMail({
    to, replyTo: process.env.LEADS_TO_EMAIL || "subupee@gmail.com", subject: `${quote ? "Quote" : "Invoice"} ${d.number} from ${site.name}`,
    text: [intro, lines.map(([k, v]) => `${k}: ${v}`).join("\n"), end].join("\n\n"),
    html: page(head, `${lines[0][1]}, ${lines[2][1]}`, [
      row({ bg: C.blue, html: `<div style="font-size:22px;line-height:1;font-weight:800;letter-spacing:-1.1px;color:#ffffff">SUBUPEE</div><div class="big" style="padding-top:34px;font-size:44px;line-height:1.05;font-weight:600;letter-spacing:-1.8px;color:#ffffff">${esc(head)}</div>` }),
      row({ bg: C.white, html: text(esc(intro).replace(/\n/g, "<br>"), `font-size:18px;color:${C.ink};padding-bottom:24px;word-break:break-word`) + facts(lines.map(([k, v]) => [k, esc(v)])) + text(end, "padding-top:20px") }),
    ].join("\n"), true),
    attachments: [{ filename: pdfName(d), content: await documentPdf(d, now), contentType: "application/pdf" }],
  });
}
