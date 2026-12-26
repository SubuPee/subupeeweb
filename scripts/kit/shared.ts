import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { company, config, pricing, site } from "../../src/data/siteData";

/** Everything lands here. The folder is in .gitignore, so personal details stay off the website and out of Git. */
export const DIR = "company-kit";
mkdirSync(DIR, { recursive: true });

/** Personal and company details, kept in company-kit/details.json. Empty ones print as a clear [blank]. */
const file = path.join(DIR, "details.json");
const empty = { name: "", title: "", phone: "", gstin: "", showProjects: true, showPartner: true };
if (!existsSync(file)) writeFileSync(file, JSON.stringify(empty, null, 2));
const saved: typeof empty = { ...empty, ...JSON.parse(readFileSync(file, "utf8")) };
export const details = {
  ...saved,
  name: saved.name || "[Your name]", title: saved.title || "[Job title]", phone: saved.phone || "[Phone number]", gstin: saved.gstin || "[Your GSTIN]",
};

export const host = config.siteUrl.replace(/^https?:\/\//, "");
export const email = config.email;
export const legalName = site.legalName;
export const address = `${company.area}, ${company.city}, ${company.region}, ${company.country}`;
/** Word and PowerPoint use this, because Inter is missing on most computers. */
export const OFFICE_FONT = "Arial";
export const BLUE = "#0022ff", INK = "#0a0a0a", WHITE = "#ffffff";

/**
 * The site's price list, minus the "5+" count that is waiting for proof. Fails when siteData changes
 * so that a new unconfirmed claim cannot slip into a sales file.
 */
export const plans = pricing.map((p) => ({ ...p, points: p.points.map((x) => x.replace(/^Choice of 5\+ B2C or B2B dynamic storefront templates$/, "A choice of ready-made B2C or B2B storefront templates").replace(/^100% source code/, "Source code")) }));
for (const x of plans.flatMap((p) => p.points)) if (/\d\+|100%|guarantee/i.test(x)) throw new Error(`Unconfirmed claim in the price list: ${x}`);
export const payments = [["40%", "Kickoff", "Pays for the start of the work."], ["30%", "Staging demo", "Due when you can try it on a private link."], ["30%", "Handover", "Due when it is ready to hand over."]] as const;

/* ---------- Logo ---------- */
const MARK = "M36 7H15a7.5 7.5 0 0 0 0 15h10a5.5 5.5 0 0 1 0 11H4";
const require = createRequire(path.resolve("package.json"));
type Font = { unitsPerEm: number; layout(s: string): { glyphs: { path: { scale(x: number, y?: number): { translate(x: number, y: number): { toSVG(): string } } } }[]; positions: { xAdvance: number }[] } };
const open = (weight: number) => (require("fontkit") as { openSync(f: string): Font }).openSync(require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`));
const fonts: Record<number, Font> = {};

/** "SUBUPEE" as outlines, so the logo never needs the font. Returns the path and its width. */
export function word(value: string, size: number, x: number, base: number, track = -0.02, weight = 700) {
  const font = (fonts[weight] ??= open(weight));
  const k = size / font.unitsPerEm, run = font.layout(value);
  let d = "", at = x;
  run.glyphs.forEach((g, i) => { d += g.path.scale(k, -k).translate(at, base).toSVG(); at += run.positions[i].xAdvance * k + size * track; });
  return { d, width: at - x - size * track };
}
const svg = (w: number, h: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
/** The strokes end flush with the edges, so the mark is cropped to its own shape: 32 x 35 units. */
const s = (color: string, x = 0, y = 0, k = 1) => `<path transform="translate(${x} ${y}) scale(${k}) translate(-3 -2.5)" d="${MARK}" fill="none" stroke="${color}" stroke-width="9"/>`;
export const markSvg = (color: string) => svg(34, 35, s(color));
export const LOGO = { w: 34 + 12 + word("SUBUPEE", 34, 0, 0).width, h: 35 };
export const logoSvg = (mark: string, letters = mark) => svg(Math.ceil(LOGO.w), 35, `${s(mark)}<path d="${word("SUBUPEE", 34, 46, 29.7).d}" fill="${letters}"/>`);
export const tileSvg = (bg: string, color: string) => svg(80, 80, `<rect width="80" height="80" rx="20" fill="${bg}"/>${s(color, 23.4, 22.9, 0.98)}`);

/** The hero's halftone "S" as dots. */
export function halftoneSvg(size: number, step: number, color: string) {
  const k = 40 / size, seg = (px: number, py: number, a: number, b: number, yy: number) => Math.hypot(px - Math.min(Math.max(px, a), b), py - yy);
  let dots = "";
  for (let y = 0; y < size; y += step) for (let x = 0; x < size; x += step) {
    const u = x * k, v = y * k;
    if ((u <= 36 && u >= 4 && Math.min(seg(u, v, 15, 36, 7), seg(u, v, 15, 25, 22), seg(u, v, 4, 25, 33)) < 4.5)
      || (u < 15 && Math.abs(Math.hypot(u - 15, v - 14.5) - 7.5) < 4.5) || (u > 25 && Math.abs(Math.hypot(u - 25, v - 27.5) - 5.5) < 4.5)) {
      dots += `<circle cx="${x + step}" cy="${y + step}" r="${(step * (0.2 + 0.24 * (x / size))).toFixed(2)}"/>`;
    }
  }
  return svg(size, size, `<g fill="${color}">${dots}</g>`);
}
export async function png(source: string, width: number, density = 600): Promise<Buffer> {
  const sharp = require("sharp") as (b: Buffer, o: object) => { resize(w: number): { png(): { toBuffer(): Promise<Buffer> } } };
  return sharp(Buffer.from(source), { density }).resize(width).png().toBuffer();
}

/* ---------- The logo inside a PDF ---------- */
type Doc = PDFKit.PDFDocument;
export function drawLogo(doc: Doc, x: number, y: number, height: number, mark: string, letters = mark) {
  const k = height / 35;
  doc.save().translate(x, y).scale(k);
  doc.save().translate(-3, -2.5).path(MARK).lineWidth(9).strokeColor(mark).stroke().restore();
  doc.path(word("SUBUPEE", 34, 46, 29.7).d).fill(letters);
  doc.restore();
  return LOGO.w * k;
}
export const run = (job: Promise<unknown>) => job.catch((e) => { console.error(e); process.exitCode = 1; });
