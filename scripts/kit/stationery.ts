/** Business cards, letterhead PDF and email signature. Run: npm run generate:kit */
import { writeFileSync } from "node:fs";
import { C, createPdf } from "../pdf-kit";
import { address, BLUE, details, DIR, drawLogo, email, host, INK, legalName, run, WHITE } from "./shared";

const mm = (n: number) => (n * 72) / 25.4;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** 90 x 55 mm, with 3 mm of extra colour on every side for the printer to cut. */
function cards() {
  const B = mm(3), W = mm(90) + B * 2, H = mm(55) + B * 2, X = B + mm(6);
  const pdf = createPdf("Subupee-Business-Cards.pdf", { Title: "Subupee business card", Subject: "90 x 55 mm, 3 mm bleed" }, 2, { dir: DIR, size: [W, H], numbers: false });
  const { doc, text } = pdf;
  const trim = () => { const d = (doc.page as unknown as { dictionary: { data: Record<string, number[]> } }).dictionary.data; d.TrimBox = [B, B, W - B, H - B]; d.BleedBox = [0, 0, W, H]; };
  pdf.addPage(BLUE); trim();
  pdf.halftone(W - mm(47), mm(5), mm(52), 3.5, WHITE);
  drawLogo(doc, X, B + mm(6), 13, WHITE);
  text("Online stores, apps\nand custom software.", X, H - B - mm(6) - 24, { size: 9.5, font: "semibold", color: WHITE, width: 130, max: H, track: -0.03 });
  pdf.addPage(WHITE); trim();
  text(details.name, X, B + mm(6), { size: 15, font: "semibold", track: -0.04, width: 190, max: H });
  text(details.title, X, B + mm(6) + 20, { size: 8.5, color: C.dim, width: 190, max: H });
  pdf.mark(W - B - mm(6) - 22, B + mm(6) - 3, 24, BLUE);
  let y = H - B - mm(6) - 58;
  for (const line of [details.phone, email, host]) y = text(line, X, y, { size: 8.5, font: "medium", width: 200, max: H }) + 2.5;
  text(`${legalName}, ${address}`, X, H - B - mm(6) - 9, { size: 6.4, color: C.dim, width: mm(80), max: H });
  return pdf.save();
}

function letterhead() {
  const pdf = createPdf("Subupee-Letterhead.pdf", { Title: "Subupee letterhead", Subject: "Blank A4 letterhead" }, 1, { dir: DIR, numbers: false });
  const M = 62, W = 595.28, H = 841.89;
  pdf.addPage();
  drawLogo(pdf.doc, M, 46, 19, BLUE, INK);
  pdf.text(`${host}\n${email}`, W - M - 200, 44, { size: 9, color: C.dim, width: 200, align: "right" });
  pdf.rule(M, H - 66, W - M * 2);
  pdf.text(`${legalName}, ${address}`, M, H - 56, { size: 8.5, color: C.dim, width: 330, max: H });
  pdf.text(`GSTIN: ${details.gstin}`, W - M - 160, H - 56, { size: 8.5, color: C.dim, width: 160, align: "right", max: H });
  return pdf.save();
}

/** Text only: Gmail blocks most pictures that are pasted in, and a broken picture looks worse than none. */
function signature() {
  const line = "font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#555555;";
  const tel = details.phone.startsWith("[") ? esc(details.phone) : `<a href="tel:${details.phone.replace(/[^\d+]/g, "")}" style="color:#555555;text-decoration:none">${esc(details.phone)}</a>`;
  const table = `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse"><tr><td style="${line}">
<div style="font-size:17px;line-height:24px;font-weight:bold;color:#111111">${esc(details.name)}</div>
<div>${esc(details.title)}, <b style="color:#0022ff">${esc(legalName)}</b></div>
<div style="padding-top:8px">${tel} &nbsp;|&nbsp; <a href="mailto:${email}" style="color:#555555;text-decoration:none">${email}</a></div>
<div><a href="https://${host}" style="color:#0022ff;text-decoration:none;font-weight:bold">${host}</a> &nbsp;|&nbsp; Bengaluru, India</div>
</td></tr></table>`;
  writeFileSync(`${DIR}/Email-Signature.html`, `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Subupee email signature</title>
<style>body{margin:0;background:#f0f0f0;font:16px/1.55 Inter,Arial,sans-serif;color:#0a0a0a}main{max-width:640px;margin:0 auto;padding:48px 20px}h1{font-size:40px;line-height:1.05;letter-spacing:-.05em;margin:0 0 28px}.card{background:#fff;border-radius:28px;padding:32px;margin-bottom:12px}button{font:600 16px Inter,Arial,sans-serif;background:#0022ff;color:#fff;border:0;border-radius:99px;padding:14px 24px;cursor:pointer;margin-bottom:28px}button:focus-visible{outline:3px solid #0a0a0a;outline-offset:3px}ol{padding-left:22px;margin:0}li{margin:6px 0}</style></head>
<body><main><h1>Email signature</h1><div class="card" id="sig">${table}</div><button type="button" id="copy">Copy signature</button>
<div class="card"><b>Put it in Gmail</b><ol><li>Press Copy signature.</li><li>In Gmail on a computer, open Settings (the gear), then See all settings.</li><li>Under Signature, choose Create new and give it a name.</li><li>Paste, choose it for new emails, then press Save Changes at the bottom.</li></ol></div></main>
<script>document.getElementById("copy").onclick=function(){var r=document.createRange();r.selectNodeContents(document.getElementById("sig"));var s=getSelection();s.removeAllRanges();s.addRange(r);var ok=document.execCommand("copy");s.removeAllRanges();this.textContent=ok?"Copied":"Select it and press Ctrl + C";};</script></body></html>
`);
  console.log(`${DIR}/Email-Signature.html`);
}
signature();
run(Promise.all([cards(), letterhead()]));
