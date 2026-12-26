import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";
import type { Doc } from "./documents";
import { amount, niceDate, quantity, secondHalf, STATES, totals, type Settings } from "./gst";

const BLUE = "#0022ff", INK = "#111111", DIM = "#5c5c5c", LINE = "#dedede", PAPER = "#f5f5f5";
const W = 595.28, H = 841.89, M = 42, INNER = W - M * 2, END = H - 62;
let fonts: Promise<Buffer[]> | undefined;
const loadFonts = () => (fonts ??= Promise.all([400, 500, 600].map((w) => readFile(path.join(process.cwd(), "node_modules/@fontsource/inter/files", `inter-latin-${w}-normal.woff`)))).catch((e) => { fonts = undefined; throw e; }));

export const pdfName = (d: Pick<Doc, "kind" | "number">) => `Subupee-${d.kind === "quote" ? "Quote" : "Invoice"}-${d.number?.replace(/\//g, "-") ?? "Draft"}.pdf`;

/** The quote or invoice as an A4 PDF. Long ones run over several pages, with the column titles repeated. */
export async function documentPdf(d: Doc, now: Settings): Promise<Buffer> {
  const [regular, medium, semibold] = await loadFonts();
  const s = d.data.seller ?? now, x = d.data, t = totals(x, s.state), draft = d.status === "draft", cur = x.currency;
  const title = d.kind === "quote" ? "Quote" : t.mode === "lut" || !x.client.india ? "Export invoice" : "Tax invoice";
  const doc = new PDFDocument({ size: "A4", margin: 0, autoFirstPage: false, bufferPages: true, font: regular as unknown as string, lang: "en", displayTitle: true, info: { Title: `${title} ${d.number ?? "(draft)"}`, Author: s.name } });
  const parts: Buffer[] = [];
  const done = new Promise<Buffer>((ok, fail) => { doc.on("data", (b: Buffer) => parts.push(b)).on("end", () => ok(Buffer.concat(parts))).on("error", fail); });
  doc.registerFont("r", regular).registerFont("m", medium).registerFont("s", semibold);

  type O = { size?: number; font?: "r" | "m" | "s"; color?: string; align?: "left" | "right"; gap?: number };
  const style = (o: O, width: number) => { const { size = 9, font = "r", gap = 2 } = o; doc.font(font).fontSize(size); return { width, lineGap: gap, align: o.align ?? "left", characterSpacing: size > 20 ? -size * 0.045 : -size * 0.01 } as const; };
  const tall = (v: string, w: number, o: O = {}) => doc.heightOfString(v || " ", style(o, w));
  /** Writes and returns the y below it. */
  const put = (v: string, px: number, y: number, w: number, o: O = {}) => { const st = style(o, w), h = doc.heightOfString(v || " ", st); doc.fillColor(o.color ?? INK).text(v, px, y, st); return y + h; };
  const rule = (y: number, color = LINE) => doc.moveTo(M, y).lineTo(W - M, y).lineWidth(0.7).strokeColor(color).stroke();
  const page = () => { doc.addPage(); return M; };
  /** Text that may be longer than a page: goes on paragraph by paragraph. */
  const flow = (v: string, y: number, w: number, o: O = {}) => { for (const p of v.split("\n")) { if (y + tall(p, w, o) > END) y = page(); y = put(p, M, y, w, o); } return y; };

  // Heading
  let y = page();
  doc.roundedRect(M, y, 34, 34, 9).fill(BLUE);
  doc.save().translate(M + 7.4, y + 7).scale(0.5).path("M36 7H15a7.5 7.5 0 0 0 0 15h10a5.5 5.5 0 0 1 0 11H4").lineWidth(9).strokeColor("#ffffff").stroke().restore();
  put(s.name, M + 44, y + 9, 260, { size: 14, font: "s" });
  put(title, W - M - 250, y - 2, 250, { size: 26, font: "s", align: "right" });
  put(d.number ?? "Draft, not valid yet", W - M - 250, y + 32, 250, { size: 10, font: "m", color: draft ? "#c4121b" : DIM, align: "right" });
  y += 66;

  // Both sides
  const col = (INNER - 24) / 2, place = x.client.india ? `${STATES[x.client.state] ?? "[State]"} (${x.client.state || "--"})` : "Outside India (96)";
  const from = put("From", M, y, col, { color: DIM }), a = put([s.name, s.address, s.gstin && `GSTIN: ${s.gstin}`, s.state && `State: ${STATES[s.state]} (${s.state})`, [s.email, s.phone].filter(Boolean).join("  |  ")].filter(Boolean).join("\n"), M, from + 2, col);
  const to = put(d.kind === "quote" ? "Prepared for" : "Billed to", M + col + 24, y, col, { color: DIM }), n = put(x.client.name || "[Client name]", M + col + 24, to + 2, col, { font: "s", size: 11 });
  const b = put([x.client.address, x.client.india ? "" : x.client.country, x.client.gstin && `GSTIN: ${x.client.gstin}`, x.client.india && x.client.state ? `State: ${place}` : "", x.client.email].filter(Boolean).join("\n"), M + col + 24, n, col);
  y = Math.max(a, b) + 16;

  // Facts strip
  const date = d.issued_on ? niceDate(d.issued_on) : "[Set when numbered]", due = d.due_on ? niceDate(d.due_on) : `${x.days} days after`;
  const facts = [["Date", date], [d.kind === "quote" ? "Valid until" : "Pay by", due], ["Place of supply", place], ...(d.kind === "invoice" ? [["Reverse charge", "No"]] : [["Currency", cur]])];
  const fw = INNER / facts.length, fh = Math.max(...facts.map(([, v]) => tall(v, fw - 20, { font: "s", size: 9.5 }))) + 32;
  doc.roundedRect(M, y, INNER, fh, 12).fill(PAPER);
  facts.forEach(([k, v], i) => { put(k, M + 12 + i * fw, y + 10, fw - 20, { size: 8, color: DIM }); put(v, M + 12 + i * fw, y + 22, fw - 20, { size: 9.5, font: "s" }); });
  y += fh + 16;

  // Lines. Tax sits in its own columns, as GST invoices need it for each line.
  const taxed = t.mode === "split" ? ["CGST", secondHalf(s.state)] : t.mode === "igst" ? ["IGST"] : [];
  const cols = [
    { h: "SAC", w: 42, get: (l: (typeof t.lines)[number]) => l.sac }, { h: "Qty", w: 28, get: (l: (typeof t.lines)[number]) => quantity(l.qty) },
    { h: "Rate", w: 60, get: (l: (typeof t.lines)[number]) => amount(l.rate, cur, false) }, { h: "Taxable", w: 62, get: (l: (typeof t.lines)[number]) => amount(l.taxable, cur, false) },
    ...taxed.map((h, i) => ({ h, w: 53, get: (l: (typeof t.lines)[number]) => `${amount(t.mode === "igst" ? l.igst : i ? l.sgst : l.cgst, cur, false)}\n${t.mode === "igst" ? l.percent : l.percent / 2}%` })),
    { h: "Total", w: 66, get: (l: (typeof t.lines)[number]) => amount(l.total, cur, false) },
  ];
  const tw = INNER - cols.reduce((sum, c) => sum + c.w, 0);
  const head = (at: number) => {
    let px = M + tw;
    put(`Description`, M, at, tw - 10, { size: 8, color: DIM });
    for (const c of cols) { put(c.h, px, at, c.w, { size: 8, color: DIM, align: "right" }); px += c.w; }
    rule(at + 15, INK); return at + 23;
  };
  y = head(y);
  for (const l of t.lines) {
    // Large sums get smaller type rather than breaking over two lines.
    const cells = cols.map((c) => { const v = c.get(l); let size = 8.5; const wide = () => { doc.font("m").fontSize(size); return Math.max(...v.split("\n").map((p) => doc.widthOfString(p))); }; while (size > 5 && wide() > c.w - 4) size -= 0.25; return { v, size }; });
    const h = Math.max(tall(l.text || "[Description]", tw - 10, { font: "m" }), ...cells.map((c, i) => tall(c.v, cols[i].w, { size: c.size })));
    if (y + h + 10 > END) y = head(page());
    put(l.text || "[Description]", M, y, tw - 10, { font: "m" });
    let px = M + tw;
    cells.forEach((c, i) => { put(c.v, px, y, cols[i].w, { size: c.size, align: "right", font: i === cells.length - 1 ? "s" : "r" }); px += cols[i].w; });
    y += h + 8; rule(y); y += 8;
  }

  // Totals
  const sums: [string, string][] = [];
  if (t.discount) sums.push(["Before discount", amount(t.gross, cur)], [`Discount, ${quantity(x.discount)}%`, `- ${amount(t.discount, cur)}`]);
  sums.push(["Taxable value", amount(t.taxable, cur)]);
  if (t.mode === "split") sums.push(["CGST", amount(t.cgst, cur)], [secondHalf(s.state), amount(t.sgst, cur)]);
  if (t.mode === "igst") sums.push(["IGST", amount(t.igst, cur)]);
  if (t.mode === "lut") sums.push(["IGST, under LUT", amount(0, cur)]);
  const rupees = cur !== "INR" && x.fx ? (v: number) => amount(Math.round((v * x.fx) / 10_000), "INR") : null;
  const sumH = sums.length * 17 + 62 + (rupees ? 48 : 0);
  if (y + sumH > END) y = page();
  y += 4;
  const sx = W - M - 250;
  for (const [k, v] of sums) { put(k, sx, y, 120, { size: 9.5, color: DIM }); put(v, sx + 100, y, 150, { size: 9.5, font: "m", align: "right" }); y += 17; }
  y += 4;
  doc.roundedRect(sx, y, 250, 42, 12).fill(BLUE);
  put("Total", sx + 14, y + 15, 60, { size: 10, font: "m", color: "#ffffff" });
  let big = 17; const sum = amount(t.total, cur); doc.font("s"); while (big > 9 && doc.fontSize(big).widthOfString(sum) > 170) big -= 0.5;
  put(sum, sx + 60, y + 21 - big * 0.6, 176, { size: big, font: "s", color: "#ffffff", align: "right" });
  y += 52;
  if (rupees) {
    y = put(`In rupees, at INR ${(x.fx / 10_000).toLocaleString("en-IN", { maximumFractionDigits: 4 })} for 1 ${cur}: taxable value ${rupees(t.taxable)}, tax ${rupees(t.tax)}, total ${rupees(t.total)}.`, sx, y, 250, { size: 8, color: DIM, align: "right" }) + 6;
  }

  // Words underneath
  const wide = INNER;
  const section = (h: string, v: string) => { if (!v) return; if (y + 14 + tall(v.split("\n")[0], wide) > END) y = page(); y = put(h, M, y + 10, wide, { font: "s", size: 10 }) + 2; y = flow(v, y, wide, { color: "#3d3d3d" }); };
  if (d.kind === "invoice" && !x.client.india) section("Export", t.mode === "lut"
    ? `SUPPLY MEANT FOR EXPORT UNDER BOND OR LETTER OF UNDERTAKING WITHOUT PAYMENT OF INTEGRATED TAX. LUT: ${s.lut || "[LUT number]"}`
    : "SUPPLY MEANT FOR EXPORT ON PAYMENT OF INTEGRATED TAX.");
  section("Reference", x.ref);
  if (d.kind === "invoice") section("How to pay", s.bank);
  section(d.kind === "quote" ? "Terms" : "Notes", x.notes);
  if (d.kind === "invoice") {
    if (y + 74 > END) y = page();
    y += 34; const bx = W - M - 190;
    doc.moveTo(bx, y + 24).lineTo(W - M, y + 24).lineWidth(0.7).strokeColor(INK).stroke();
    put(`Authorised signatory, ${s.name}`, bx, y + 30, 190, { size: 8, color: DIM });
  }

  // Page numbers and marks, once the number of pages is known
  const { count } = doc.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    doc.switchToPage(i);
    put([s.name, d.number ?? "Draft"].join("  |  "), M, H - 40, 340, { size: 8, color: DIM });
    put(`Page ${i + 1} of ${count}`, W - M - 100, H - 40, 100, { size: 8, color: DIM, align: "right" });
    const stamp = draft ? "DRAFT" : d.status === "cancelled" ? "CANCELLED" : "";
    if (stamp) { doc.save().rotate(-35, { origin: [W / 2, H / 2] }).fillOpacity(0.08); put(stamp, 0, H / 2 - 50, W, { size: 100, font: "s", color: "#c4121b", align: "center" as "left" }); doc.restore(); }
  }
  doc.end();
  return done;
}
