/** Company profile PDF. Run: npm run generate:kit */
import { about, capabilities, currencies, guarantees, money, partners, projects, services, steps } from "../../src/data/siteData";
import { C, createPdf, H, INNER, M, W } from "../pdf-kit";
import { address, BLUE, details, DIR, drawLogo, email, host, INK, legalName, payments, plans, run, WHITE } from "./shared";

const pages = details.showProjects ? 8 : 7;
const pdf = createPdf("Subupee-Company-Profile.pdf", { Title: `${legalName}: company profile`, Subject: "Online stores, apps and custom software" }, pages, { dir: DIR });
const { doc, text, box, rule } = pdf;

function page(label: string, title: string, rest: string) {
  pdf.addPage();
  drawLogo(doc, M, 38, 13, BLUE, INK);
  text(label, W - M - 260, 40, { size: 9, font: "medium", color: C.dim, width: 260, align: "right" });
  text(`${email}  |  ${host}`, M, H - 36, { size: 8, font: "medium", color: C.dim, width: 300, max: H });
  const y = text(title, M, 84, { size: 32, font: "semibold", track: -0.05, lead: 0.12 });
  return text(rest, M, y, { size: 32, font: "semibold", color: C.dim, track: -0.05, lead: 0.12 }) + 26;
}
/** A tile with a title at the top and text under it. */
function tile(x: number, y: number, w: number, h: number, bg: string, title: string, body: string, size = 16) {
  const dark = bg === BLUE || bg === INK;
  box(x, y, w, h, bg, 20);
  const ty = text(title, x + 20, y + 20, { size, font: "semibold", color: dark ? WHITE : C.ink, track: -0.04, lead: 0.16, width: w - 40 }) + 7;
  return text(body, x + 20, ty, { size: 10.5, color: dark ? "#e4e8ff" : C.dim, width: w - 40, max: y + h - 14 });
}
const G = 10, half = (INNER - G) / 2;

// 1. Cover
pdf.addPage(INK);
pdf.halftone(W - 390, 96, 430, 8.6, BLUE);
drawLogo(doc, M, 46, 20, WHITE);
let y = text("Online stores, apps and custom software.", M, 540, { size: 47, font: "semibold", color: WHITE, track: -0.055, lead: 0.06, width: INNER });
text("Company profile", M, y + 14, { size: 15, color: "#d6d6d6" });
text(`${legalName}  |  ${host}`, M, H - 40, { size: 9.5, font: "medium", color: WHITE, width: 340, max: H });

// 2. About
y = page("About us", about.title, "Based in Bengaluru.");
for (const p of [about.intro, ...about.story]) y = text(p, M, y, { size: 12.5, color: p === about.intro ? C.ink : C.dim, font: p === about.intro ? "semibold" : "regular", width: 440, lead: 0.46 }) + 13;
y += 14;
about.principles.forEach((p, i) => tile(M + (i % 2) * (half + G), y + Math.floor(i / 2) * (136 + G), half, 136, i === 0 ? BLUE : C.paper, p.title, p.text));

// 3. Two offers
y = page("What we offer", "Two ways to start.", "One team for both.");
box(M, y, INNER, 262, BLUE, 24);
pdf.halftone(W - M - 190, y + 46, 180, 5, "#4d64ff");
text("1", M + 24, y + 22, { size: 13, font: "semibold", color: WHITE });
let ty = text(about.offers[0].title, M + 24, y + 44, { size: 29, font: "semibold", color: WHITE, track: -0.05, lead: 0.1, width: 300 }) + 10;
ty = text(about.offers[0].text, M + 24, ty, { size: 12, color: WHITE, width: 290, lead: 0.42 }) + 12;
text("Fashion, electronics, grocery, wholesale (B2B) or a mix of retail and wholesale.", M + 24, ty, { size: 12, color: "#e4e8ff", width: 290, lead: 0.42, max: y + 250 });
y += 262 + G;
box(M, y, INNER, 200, INK, 24);
text("2", M + 24, y + 22, { size: 13, font: "semibold", color: WHITE });
ty = text(about.offers[1].title, M + 24, y + 44, { size: 29, font: "semibold", color: WHITE, track: -0.05, lead: 0.1, width: 420 }) + 10;
ty = text(about.offers[1].text, M + 24, ty, { size: 12, color: "#d6d6d6", width: 380, lead: 0.42 }) + 14;
text(capabilities.map((c) => c.title).join("  /  "), M + 24, ty, { size: 10, font: "medium", color: WHITE, width: INNER - 48, lead: 0.5, max: y + 188 });
text(`Prices for both are on page ${pages - 1}.`, M, y + 218, { size: 10.5, color: C.dim });

// 4. Services
y = page("Services", "Four services.", "From first sketch to launch.");
const sh = 262;
services.forEach((s, i) => {
  const x = M + (i % 2) * (half + G), yy = y + Math.floor(i / 2) * (sh + G), bg = [BLUE, C.paper, C.paper, INK][i], dark = i === 0 || i === 3;
  let by = tile(x, yy, half, sh, bg, s.name, s.text, 19) + 12;
  for (const item of s.included.slice(0, 5)) {
    rule(x + 20, by, half - 40, dark ? (i === 0 ? "#5a70ff" : "#3a3a3a") : C.line);
    by = text(item.t, x + 20, by + 6, { size: 10, font: "medium", color: dark ? WHITE : C.ink, width: half - 40, max: yy + sh - 10 }) + 5;
  }
});

// 5. Selected work
if (details.showProjects) {
  y = page("Selected work", "Our portfolio.", "Stores, dashboards and websites.");
  const ph = details.showPartner ? 49 : 54;
  for (const p of projects) {
    rule(M, y, INNER);
    text(p.name, M, y + 10, { size: 13, font: "semibold", track: -0.03, width: 160 });
    text(p.kind, M, y + 27, { size: 9.5, color: C.dim, width: 160 });
    text(`${p.features.slice(0, 3).map((f, i) => (i ? f[0].toLowerCase() + f.slice(1) : f)).join(", ")}.`, M + 172, y + 11, { size: 10, color: C.dim, width: 218, max: y + ph });
    text(p.outcome[0].value, W - M - 104, y + 9, { size: 15, font: "semibold", color: BLUE, track: -0.04, width: 104 });
    text(p.outcome[0].label.replace(/[:,].*/, ""), W - M - 104, y + 28, { size: 8.5, color: C.dim, width: 104, max: y + ph + 4 });
    y += ph;
  }
  rule(M, y, INNER);
  y = text("Numbers are counted from the code we delivered.", M, y + 10, { size: 9, color: C.dim }) + 12;
  if (details.showPartner) {
    const p = partners[0];
    box(M, y, INNER, 54, C.tint, 16);
    text(`Partner: ${p.name}`, M + 18, y + 19, { size: 12, font: "semibold", width: 130 });
    text(p.text, M + 160, y + 14, { size: 10, color: C.dim, width: INNER - 178, max: y + 50 });
  }
}

// 6. How we work
y = page("How we work", "Five steps.", "You approve each one.");
steps.forEach((s, i) => {
  const h = 92, dark = i === 4;
  box(M, y, INNER, h, dark ? BLUE : C.paper, 20);
  text(String(i + 1), M + 22, y + 24, { size: 36, font: "semibold", color: dark ? WHITE : BLUE, track: -0.05, width: 44 });
  text(s.title, M + 82, y + 22, { size: 16, font: "semibold", color: dark ? WHITE : C.ink, track: -0.04, width: 150 });
  text(s.text, M + 236, y + 21, { size: 11, color: dark ? WHITE : C.dim, width: INNER - 262, lead: 0.42, max: y + h - 8 });
  y += h + 8;
});
text("You can sign our mutual NDA before the first call. Ask for it by email, or download it from the website.", M, y + 10, { size: 10.5, color: C.dim, width: 420 });

// 7. Prices
y = page("Prices", "Clear starting prices.", "One written quote.");
const priced = plans.filter((p) => p.from);
priced.forEach((p, i) => {
  const x = M + i * (half + G), dark = i === 1, h = 312;
  box(x, y, half, h, dark ? BLUE : C.paper, 22);
  text(p.name, x + 20, y + 20, { size: 15, font: "semibold", color: dark ? WHITE : C.ink, width: half - 40 });
  text(p.note, x + 20, y + 40, { size: 10, color: dark ? "#e4e8ff" : C.dim, width: half - 40 });
  text("From", x + 20, y + 68, { size: 10, font: "medium", color: dark ? WHITE : C.dim, width: 60 });
  text(money(p.from!.USD), x + 20, y + 79, { size: 34, font: "semibold", color: dark ? WHITE : C.ink, track: -0.055, width: half - 40 });
  let py = y + 128;
  for (const point of p.points) { rule(x + 20, py, half - 40, dark ? "#5a70ff" : C.line); py = text(point, x + 20, py + 6, { size: 9.8, font: "medium", color: dark ? WHITE : C.ink, width: half - 40, max: y + h - 6 }) + 5; }
});
y += 312 + 16;
const cols = 132, cw = (INNER - cols) / currencies.length;
currencies.forEach((c, i) => text(c.code, M + cols + i * cw, y, { size: 9, font: "semibold", color: C.dim, width: cw, align: "right" }));
y += 17;
for (const p of priced) {
  rule(M, y, INNER);
  // The PDF font has no rupee sign.
  text(p.name, M, y + 8, { size: 10.5, font: "semibold", width: cols });
  currencies.forEach((c, i) => text(money(p.from![c.code], c.code).replace("₹", "Rs "), M + cols + i * cw, y + 8, { size: 10.5, width: cw, align: "right" }));
  y += 29;
}
rule(M, y, INNER);
y = text("Custom builds and monthly teams are quoted after a free call. Prices do not include taxes, hosting, app store fees or payment gateway fees. Apple and Google make the final decision on app approval.", M, y + 11, { size: 9.5, color: C.dim, width: INNER }) + 14;
let px = M;
payments.forEach(([share, name], i) => {
  const w = ((INNER - G * 2) * [40, 30, 30][i]) / 100;
  box(px, y, w, 62, [INK, C.tint, C.tint][i], 16);
  text(share, px + 16, y + 11, { size: 20, font: "semibold", color: i ? C.ink : WHITE, track: -0.05, width: w - 32 });
  text(name, px + 16, y + 38, { size: 10, font: "medium", color: i ? C.dim : "#d6d6d6", width: w - 32, max: y + 60 });
  px += w + G;
});

// 8. Contact
pdf.addPage(BLUE);
drawLogo(doc, M, 46, 20, WHITE);
y = text("Tell us what you want to build.", M, 118, { size: 47, font: "semibold", color: WHITE, track: -0.055, lead: 0.06, width: 420 }) + 16;
text("The first call is free, with no obligation.", M, y, { size: 14, color: WHITE });
y = 330;
guarantees.forEach((g, i) => {
  const x = M + (i % 2) * (half + G), yy = y + Math.floor(i / 2) * (112 + G);
  box(x, yy, half, 112, "#1f3dff", 20);
  text(g.title, x + 18, yy + 18, { size: 14, font: "semibold", color: WHITE, width: half - 36 });
  text(g.text, x + 18, yy + 40, { size: 10.5, color: WHITE, width: half - 36, max: yy + 106 });
});
y = 600;
box(M, y, INNER, 150, WHITE, 24);
text(details.name, M + 24, y + 24, { size: 20, font: "semibold", track: -0.04, width: 220 });
text(`${details.title}, ${legalName}`, M + 24, y + 50, { size: 10.5, color: C.dim, width: 220 });
let cy = y + 26;
for (const [value, link] of [[details.phone, ""], [email, `mailto:${email}`], [host, `https://${host}`], [address, ""]]) cy = text(value, M + 270, cy, { size: 11.5, font: "medium", width: INNER - 294, link: link || undefined, max: y + 144 }) + 7;
run(pdf.save());
