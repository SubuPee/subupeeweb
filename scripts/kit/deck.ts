/** Pitch deck, editable in PowerPoint. Run: npm run generate:kit */
import { readFileSync, writeFileSync } from "node:fs";
import JSZip from "jszip";
import PptxGenJS from "pptxgenjs";
import { about, capabilities, guarantees, money, projects, steps } from "../../src/data/siteData";
import { address, BLUE, details, DIR, email, halftoneSvg, host, INK, legalName, LOGO, logoSvg, OFFICE_FONT, payments, plans, png, run, WHITE } from "./shared";

const FILE = `${DIR}/Subupee-Pitch-Deck.pptx`;
type Color = PptxGenJS.SchemeColor;
/** Theme colours, so the whole deck can be recoloured from PowerPoint's Design tab. */
const COLORS = { dk1: "0A0A0A", lt1: "FFFFFF", dk2: "5C5C5C", lt2: "F2F2F2", accent1: "0022FF", accent2: "7F8FFF", accent3: "E6E9FF", accent4: "3A3A3A", accent5: "4D64FF", accent6: "B9B9B9", hlink: "0022FF", folHlink: "5C5C5C" };

async function build() {
  const p = new PptxGenJS();
  p.layout = "LAYOUT_WIDE"; p.title = `${legalName}: pitch deck`; p.author = legalName; p.company = legalName;
  p.theme = { headFontFace: OFFICE_FONT, bodyFontFace: OFFICE_FONT };
  const K = p.SchemeColor, ink = K.text1, dim = K.text2, white = K.background1, paper = K.background2, blue = K.accent1, tint = K.accent3;
  const data = async (s: string, w: number) => `image/png;base64,${(await png(s, w)).toString("base64")}`;
  const [darkLogo, lightLogo, dots, whiteDots] = await Promise.all([data(logoSvg(BLUE, INK), 900), data(logoSvg(WHITE), 900), data(halftoneSvg(430, 9, BLUE), 1500), data(halftoneSvg(430, 9, WHITE), 1500)]);
  const X = 0.6, CW = 13.33 - X * 2, lw = (h: number) => (LOGO.w * h) / 35;

  const title = (y: number, h: number, size: number, color: Color, w = CW) => ({ placeholder: { options: { name: "title", type: "title" as const, x: X, y, w, h, margin: 0, fontSize: size, bold: true, color, align: "left" as const, valign: "top" as const, charSpacing: -1 }, text: "Title" } });
  p.defineSlideMaster({
    title: "Content", background: { color: white },
    objects: [
      { image: { x: X, y: 0.42, w: lw(0.24), h: 0.24, data: darkLogo } }, title(0.95, 1.35, 36, ink),
      { text: { text: `${email}  |  ${host}`, options: { x: X, y: 6.98, w: 6, h: 0.25, margin: 0, fontSize: 10, color: dim } } },
    ],
    slideNumber: { x: 12.13, y: 6.98, w: 0.6, h: 0.25, fontSize: 10, color: dim, align: "right" },
  });
  const cover = (name: string, bg: Color, picture: string) => p.defineSlideMaster({
    title: name, background: { color: bg },
    objects: [
      { image: { x: 7.1, y: 0.75, w: 6.6, h: 6.6, data: picture } }, { image: { x: X, y: 0.55, w: lw(0.36), h: 0.36, data: lightLogo } }, title(name === "Cover" ? 2.75 : 1.7, 2.7, 50, white, name === "Cover" ? 6.2 : 7.2),
      { placeholder: { options: { name: "body", type: "body", x: X, y: name === "Cover" ? 5.75 : 4.4, w: 6.4, h: name === "Cover" ? 0.9 : 2.3, margin: 0, fontSize: 18, color: white, valign: "top" }, text: "Details" } },
    ],
  });
  cover("Cover", ink, dots); cover("Closing", blue, whiteDots);

  type Slide = ReturnType<typeof p.addSlide>;
  let section = "";
  const start = (name: string) => { section = name; p.addSection({ title: name }); };
  const slide = (first: string, second: string, notes: string) => {
    const s = p.addSlide({ masterName: "Content", sectionTitle: section });
    s.addText([{ text: first, options: { breakLine: true } }, { text: second, options: { color: dim } }], { placeholder: "title" });
    s.addNotes(notes);
    return s;
  };
  let n = 0;
  const box = (s: Slide, x: number, y: number, w: number, h: number, color: Color, r = 0.2) => s.addShape(p.ShapeType.roundRect, { x, y, w, h, rectRadius: r, fill: { color }, objectName: `Tile ${++n}` });
  const text = (s: Slide, value: string, x: number, y: number, w: number, h: number, size: number, color: Color, o: object = {}) =>
    s.addText(value, { x, y, w, h, margin: 0, fontSize: size, color, align: "left", valign: "top", isTextBox: true, objectName: `Text ${++n}`, ...o });

  start("Introduction");
  const c = p.addSlide({ masterName: "Cover", sectionTitle: section });
  c.addText(["Your store.", "Your apps.", "Your code."].map((t, i) => ({ text: t, options: { breakLine: i < 2 } })), { placeholder: "title" });
  c.addText("For [Client name], [Date]", { placeholder: "body" });
  c.addNotes("Replace the client name and date. Say who you are, then ask what the client sells and who buys it.");

  let s = slide("Growing brands usually have", "two costly choices", "Ask which of the two the client is living with today. Let them talk before you move on.");
  const h2 = (CW - 0.25) / 2;
  [["Rent a platform", "Monthly fees never stop, and you can never own what your store runs on."], ["Pay for a long custom build", "You spend first and wait before you sell anything."]].forEach(([t, d], i) => {
    const x = X + i * (h2 + 0.25);
    box(s, x, 2.6, h2, 1.95, paper);
    text(s, t, x + 0.35, 2.9, h2 - 0.7, 0.45, 22, ink, { bold: true }); text(s, d, x + 0.35, 3.45, h2 - 0.7, 0.8, 16, dim);
  });
  box(s, X, 4.8, CW, 1.85, blue);
  text(s, "There is a third way", X + 0.35, 5.1, 4.2, 0.45, 22, white, { bold: true });
  text(s, "Start from a store that is already designed, put your brand on it and keep the source code.", X + 4.9, 5.1, CW - 5.3, 1.1, 20, white);

  start("What we do");
  s = slide("We give you two ways to start,", "with one team for both", "Point at the one that fits what the client told you. Spend your time there.");
  about.offers.forEach((o, i) => {
    const x = X + i * (h2 + 0.25);
    box(s, x, 2.6, h2, 4.05, i ? ink : blue, 0.3);
    text(s, String(i + 1), x + 0.4, 2.95, 1, 0.9, 54, white, { bold: true });
    text(s, o.title, x + 0.4, 4.2, h2 - 0.8, 0.55, 26, white, { bold: true });
    text(s, o.text, x + 0.4, 4.9, h2 - 0.8, 1.4, 16, white);
  });

  s = slide("In the ready-made store, web and apps", "share one backend", "Explain it simply: change a price once and it changes everywhere. Open the previews on the website if the client wants to see screens.");
  const by = 2.65, bh = 3.95, cw = 3.45, mid = X + (CW - cw) / 2, right = X + CW - cw;
  text(s, "Your customers use", X, by, cw, 0.3, 14, dim, { bold: true }); text(s, "Your team uses", right, by, cw, 0.3, 14, dim, { bold: true });
  const side = (names: string[], x: number, color: Color, on: Color) => names.forEach((name, i) => {
    const gap = 0.16, h = (bh - 0.45 - gap * (names.length - 1)) / names.length, y = by + 0.45 + i * (h + gap);
    const from = x < mid ? x + cw : mid + cw;
    s.addShape(p.ShapeType.line, { x: from, y: y + h / 2, w: mid - (X + cw), h: 0, line: { color: K.accent2, width: 2 }, objectName: `Link ${++n}` });
    box(s, x, y, cw, h, color, 0.15);
    text(s, name, x + 0.3, y, cw - 0.6, h, 18, on, { bold: true, valign: "middle" });
  });
  side(["Web store", "Android app", "iOS app"], X, tint, ink);
  side(["Orders and delivery", "Stock", "Vendors", "Revenue"], right, paper, ink);
  box(s, mid, by + 0.45, cw, bh - 0.45, blue, 0.3);
  text(s, "One backend", mid + 0.35, by + 1.2, cw - 0.7, 0.5, 26, white, { bold: true });
  text(s, "Products, prices, stock, orders and payments are kept in one place.", mid + 0.35, by + 1.9, cw - 0.7, 1.4, 16, white);

  s = slide("When you need something of your own,", "we build it from scratch", "Pick one or two of these to talk about. The small text lists the usual tools.");
  capabilities.forEach((x, i) => {
    const px = X + (i % 2) * (h2 + 0.25), py = 2.6 + Math.floor(i / 2) * 2.1, dark = i === 0;
    box(s, px, py, h2, 1.95, dark ? blue : paper);
    text(s, x.title, px + 0.35, py + 0.25, h2 - 0.7, 0.4, 19, dark ? white : ink, { bold: true });
    text(s, x.text, px + 0.35, py + 0.72, h2 - 0.7, 0.6, 15, dark ? white : dim);
    text(s, x.stack.join(", "), px + 0.35, py + 1.5, h2 - 0.7, 0.25, 11, dark ? white : ink, { bold: true });
  });

  if (details.showProjects) {
    start("Work");
    s = slide("We build complete products,", "not only the first screen", "Numbers are counted from the delivered code. They are not business results, so do not present them that way.");
    const w3 = (CW - 0.5) / 3;
    (["Bloom", "Nook Partner Hub", "Premium Transfers"] as const).forEach((name, i) => {
      const w = projects.find((x) => x.name === name)!, best = [0, 1, 0][i], x = X + i * (w3 + 0.25), dark = i === 0;
      box(s, x, 2.6, w3, 3.75, dark ? blue : paper, 0.25);
      text(s, w.outcome[best].value, x + 0.35, 2.85, w3 - 0.7, 1.05, 66, dark ? white : blue, { bold: true, charSpacing: -3 });
      text(s, w.outcome[best].label, x + 0.35, 3.95, w3 - 0.7, 0.3, 14, dark ? white : dim);
      text(s, w.name, x + 0.35, 4.55, w3 - 0.7, 0.4, 20, dark ? white : ink, { bold: true });
      text(s, `${w.kind}: ${w.features.slice(0, 3).join(", ").toLowerCase()}.`, x + 0.35, 5.0, w3 - 0.7, 1.15, 14, dark ? white : dim);
    });
    text(s, "Counted from the code we delivered.", X, 6.52, 6, 0.25, 11, dim);

    s = slide("Our portfolio covers travel, retail,", "culture and technology", "Only name clients who have agreed to be shown. Delete a row if you are not sure.");
    const cell = (value: string, bold: boolean) => ({ text: value, options: { bold, color: bold ? ink : dim, fontSize: bold ? 17 : 15 } });
    [projects.slice(0, 5), projects.slice(5)].forEach((list, i) => s.addTable(list.map((x) => [cell(x.name, true), cell(x.kind, false)]), {
      x: X + i * (h2 + 0.25), y: 2.6, w: h2, colW: [2.95, h2 - 2.95], rowH: 0.76, margin: [0, 0.05, 0, 0.05], valign: "middle", border: [{ type: "none" }, { type: "none" }, { type: "solid", pt: 1, color: "DEDEDE" }, { type: "none" }], objectName: `Projects ${i + 1}`,
    }));
  }

  start("Working together");
  s = slide("Every project follows five steps,", "and you approve each one", "Explain that work appears on a private link as it is built, so the client can change direction early.");
  const w5 = (CW - 0.8) / 5;
  steps.forEach((x, i) => {
    const px = X + i * (w5 + 0.2), dark = i === 4;
    box(s, px, 2.6, w5, 4.05, dark ? blue : paper);
    text(s, String(i + 1), px + 0.25, 2.8, 1, 0.8, 44, dark ? white : blue, { bold: true });
    text(s, x.title, px + 0.25, 3.7, w5 - 0.45, 0.65, 17, dark ? white : ink, { bold: true });
    text(s, x.text, px + 0.25, 4.4, w5 - 0.45, 2.1, 14, dark ? white : dim);
  });

  s = slide(`Prices start at ${money(plans[0].from!.USD)},`, "and your quote is fixed in writing", "Prices are in US dollars. The company profile lists them in dirhams, pounds, euros and rupees too. App stores make the final decision on approval.");
  const w3 = (CW - 0.5) / 3;
  plans.forEach((x, i) => {
    const px = X + i * (w3 + 0.25), dark = i === 1, on = dark ? white : ink;
    box(s, px, 2.5, w3, 3.95, dark ? blue : paper, 0.25);
    text(s, x.name, px + 0.3, 2.7, w3 - 0.6, 0.35, 16, on, { bold: true });
    text(s, x.from ? `From ${money(x.from.USD)}` : "Custom quote", px + 0.3, 3.1, w3 - 0.6, 0.6, 30, on, { bold: true, charSpacing: -1 });
    const short = [["Web store with your branding", "One admin dashboard", "Payments and shipping connected"], ["Everything in Launchpad", "Android and iOS apps", "All admin dashboards", "Help with app store publishing"], ["Built around your needs", "Integrations with your systems", "Per project or monthly"]][i];
    s.addText(short.map((t, j) => ({ text: t, options: { bullet: { indent: 14 }, paraSpaceAfter: 7, breakLine: j < short.length - 1 } })), { x: px + 0.3, y: 4.0, w: w3 - 0.6, h: 2.2, margin: 0, fontSize: 15, color: on, valign: "top", isTextBox: true, objectName: `Points ${i + 1}` });
  });
  text(s, "Taxes, hosting, app store fees and payment gateway fees are extra.", X, 6.58, 9, 0.25, 11, dim);

  s = slide("You pay in three parts,", "as the work is delivered", "The first payment starts the work. The other two follow things the client can see.");
  s.addChart(p.ChartType.doughnut, [{ name: "Share of the price", labels: payments.map((x) => x[1]), values: [40, 30, 30] }], {
    x: X, y: 2.5, w: 4.4, h: 4.2, holeSize: 58, chartColors: [COLORS.accent1, COLORS.accent2, COLORS.accent6], dataBorder: { pt: 2, color: "FFFFFF" },
    showLegend: false, showTitle: false, showPercent: false, showValue: false, showLabel: false, showLeaderLines: false, altText: "40% at kickoff, 30% at the staging demo, 30% at handover", objectName: "Payment chart",
  });
  payments.forEach(([share, name, note], i) => {
    const y = 2.65 + i * 1.35;
    s.addShape(p.ShapeType.ellipse, { x: 5.6, y: y + 0.28, w: 0.24, h: 0.24, fill: { color: [K.accent1, K.accent2, K.accent6][i] }, objectName: `Key ${i + 1}` });
    text(s, share, 6.1, y, 1.8, 0.8, 40, ink, { bold: true, charSpacing: -2 });
    text(s, name, 8.0, y + 0.02, 4.6, 0.4, 20, ink, { bold: true }); text(s, note, 8.0, y + 0.45, 4.6, 0.4, 15, dim);
  });

  s = slide("When we finish,", "the code is handed to you", "Be exact on ownership: work made only for the client becomes theirs once paid for. The ready-made base is shared, and they may use and change it for good.");
  guarantees.forEach((x, i) => {
    const px = X + (i % 2) * (h2 + 0.25), py = 2.6 + Math.floor(i / 2) * 2.1, dark = i === 1;
    box(s, px, py, h2, 1.95, dark ? blue : paper);
    text(s, x.title, px + 0.35, py + 0.35, h2 - 0.7, 0.45, 21, dark ? white : ink, { bold: true });
    text(s, x.text, px + 0.35, py + 0.9, h2 - 0.7, 0.8, 16, dark ? white : dim);
  });

  const e = p.addSlide({ masterName: "Closing", sectionTitle: section });
  e.addText("Next step: a free call about your project", { placeholder: "title" });
  e.addText([`${details.name}, ${details.title}`, details.phone, email, host, address].map((t, i, a) => ({ text: t, options: { bold: i === 0, fontSize: i === 4 ? 13 : 18, paraSpaceAfter: 5, breakLine: i < a.length - 1 } })), { placeholder: "body" });
  e.addNotes("Agree a date for the call before you finish. Offer to sign the mutual NDA first.");

  await p.writeFile({ fileName: FILE });
  // pptxgenjs always writes Office's own palette, so ours goes into the theme afterwards.
  const zip = await JSZip.loadAsync(readFileSync(FILE)), part = "ppt/theme/theme1.xml";
  const xml = await zip.file(part)!.async("string");
  const scheme = `<a:clrScheme name="Subupee">${Object.entries(COLORS).map(([k, v]) => `<a:${k}><a:srgbClr val="${v}"/></a:${k}>`).join("")}</a:clrScheme>`;
  const next = xml.replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, scheme).replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, '$1Subupee"');
  if (!next.includes(scheme)) throw new Error("The deck's theme could not be coloured");
  zip.file(part, next);
  writeFileSync(FILE, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
  console.log(FILE);
}
run(build());
