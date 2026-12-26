/** Logo files and the brand guide. Run: npm run generate:kit */
import { mkdirSync, writeFileSync } from "node:fs";
import { C, createPdf } from "../pdf-kit";
import { BLUE, DIR, drawLogo, email, host, INK, LOGO, logoSvg, markSvg, OFFICE_FONT, png, run, tileSvg, WHITE } from "./shared";

async function logos() {
  mkdirSync(`${DIR}/logo`, { recursive: true });
  const files: [string, string, number][] = [
    ["logo-blue-and-black", logoSvg(BLUE, INK), 2000], ["logo-blue", logoSvg(BLUE), 2000], ["logo-black", logoSvg(INK), 2000], ["logo-white", logoSvg(WHITE), 2000],
    ["mark-blue", markSvg(BLUE), 1000], ["mark-black", markSvg(INK), 1000], ["mark-white", markSvg(WHITE), 1000],
    ["profile-picture-blue", tileSvg(BLUE, WHITE), 1024], ["profile-picture-black", tileSvg(INK, WHITE), 1024],
  ];
  await Promise.all(files.map(async ([name, source, width]) => {
    writeFileSync(`${DIR}/logo/${name}.svg`, source);
    writeFileSync(`${DIR}/logo/${name}.png`, await png(source, width));
  }));
  console.log(`${DIR}/logo: ${files.length} logos, SVG and PNG`);
}

const W = 841.89, H = 595.28, M = 46, INNER = W - M * 2;
const pdf = createPdf("Subupee-Brand-Guide.pdf", { Title: "Subupee brand guide", Subject: "Logo, colour, type and layout" }, 8, { dir: DIR, size: [W, H] });
const { doc, text, box, rule } = pdf;
const logo = (x: number, y: number, h: number, a: string, b = a) => drawLogo(doc, x, y, h, a, b);
const logoWidth = (h: number) => (LOGO.w * h) / 35;

function page(label: string, title: string, rest: string) {
  pdf.addPage();
  logo(M, 34, 13, BLUE, INK);
  text(label, W - M - 260, 36, { size: 9, font: "medium", color: C.dim, width: 260, align: "right" });
  text(`${email}  |  ${host}`, M, H - 36, { size: 8, font: "medium", color: C.dim, width: 300, max: H });
  const y = text(title, M, 72, { size: 30, font: "semibold", track: -0.05, lead: 0.12 });
  return text(rest, M, y, { size: 30, font: "semibold", color: C.dim, track: -0.05, lead: 0.12 }) + 22;
}
/** A tile with a caption under it. */
function tile(x: number, y: number, w: number, h: number, bg: string, caption: string, draw: (cx: number, cy: number) => void) {
  box(x, y, w, h, bg, 18);
  doc.save().roundedRect(x, y, w, h, 18).clip(); draw(x + w / 2, y + h / 2); doc.restore();
  text(caption, x + 2, y + h + 8, { size: 10, color: C.dim, width: w - 4 });
}
const centred = (h: number, a: string, b = a) => (cx: number, cy: number) => { logo(cx - logoWidth(h) / 2, cy - h / 2, h, a, b); };

function guide() {
  // 1. Cover
  pdf.addPage(BLUE);
  pdf.halftone(W - 470, 40, 520, 9.5, WHITE);
  logo(M, 44, 20, WHITE);
  let y = text("Brand guide", M, 390, { size: 64, font: "semibold", color: WHITE, track: -0.06, lead: 0.05, width: 460 });
  text("How Subupee looks and sounds, in eight pages.", M, y + 10, { size: 15, color: WHITE, width: 420 });

  // 2. Logo
  y = page("Logo", "One logo.", "Two parts.");
  const half = (INNER - 14) / 2;
  tile(M, y, half, 250, C.paper, "Main logo. Use it wherever there is room, always on the left or centred.", centred(44, BLUE, INK));
  tile(M + half + 14, y, half, 250, BLUE, "The mark on its own. Use it for profile pictures, app icons and small spaces.", (cx, cy) => pdf.mark(cx - 60, cy - 60, 120, WHITE));
  text("The files are in the logo folder: SVG for designers, printers and websites, PNG for documents and social media.", M, y + 300, { size: 11.5, font: "medium", width: INNER });

  // 3. Space and size
  y = page("Logo", "Give it room.", "Keep it readable.");
  const lh = 58, lw = logoWidth(lh), gap = lh / 2;
  box(M, y, half + 60, 260, C.paper, 18);
  const ox = M + (half + 60 - lw) / 2, oy = y + (260 - lh) / 2;
  doc.save().rect(ox - gap, oy - gap, lw + gap * 2, lh + gap * 2).dash(4, { space: 4 }).lineWidth(1).strokeColor(BLUE).stroke().undash().restore();
  logo(ox, oy, lh, BLUE, INK);
  for (const [x, yy] of [[ox - gap, oy - gap], [ox + lw, oy - gap], [ox - gap, oy + lh], [ox + lw, oy + lh]]) doc.save().fillOpacity(0.16).rect(x, yy, gap, gap).fill(BLUE).restore();
  text("Clear space on every side: half the height of the mark.", M + 2, y + 268, { size: 10, color: C.dim, width: half });
  const rx = M + half + 90, rw = W - M - rx;
  let ry = y + 6;
  for (const [title, body, draw] of [
    ["Smallest on screen", "Main logo 90 px wide, mark 16 px wide.", () => logo(rx, ry, 16, BLUE, INK)],
    ["Smallest in print", "Main logo 22 mm wide, mark 5 mm wide.", () => logo(rx, ry, (62.4 / LOGO.w) * 35, BLUE, INK)],
  ] as const) {
    draw(); ry += 30;
    ry = text(title, rx, ry, { size: 14, font: "semibold", width: rw }) + 3;
    ry = text(body, rx, ry, { size: 11, color: C.dim, width: rw }) + 34;
  }

  // 4. Right backgrounds
  y = page("Logo", "Four versions.", "Pick the one that stands out.");
  const quarter = (INNER - 14) / 2, th = 138;
  ([[WHITE, BLUE, INK, "Blue and black on white. The first choice."], [BLUE, WHITE, WHITE, "White on blue."], [INK, WHITE, WHITE, "White on black."], [C.paper, INK, INK, "Black on light grey, or for one-colour printing."]] as const).forEach(([bg, a, b, note], i) => {
    const x = M + (i % 2) * (quarter + 14), yy = y + Math.floor(i / 2) * (th + 38);
    tile(x, yy, quarter, th, bg, note, centred(34, a, b));
    if (bg === WHITE) doc.roundedRect(x + 0.5, yy + 0.5, quarter - 1, th - 1, 18).lineWidth(1).strokeColor(C.line).stroke();
  });

  // 5. Mistakes
  y = page("Logo", "Please don\u2019t.", "Six common mistakes.");
  const third = (INNER - 28) / 3;
  const wrong: [string, string, (cx: number, cy: number) => void][] = [
    [C.paper, "Stretch or squash it.", (cx, cy) => { doc.save().translate(cx, cy).scale(1.25, 0.6); centred(30, BLUE, INK)(0, 0); doc.restore(); }],
    [C.paper, "Tilt it.", (cx, cy) => { doc.save().rotate(-14, { origin: [cx, cy] }); centred(28, BLUE, INK)(cx, cy); doc.restore(); }],
    [C.paper, "Change its colours.", centred(28, "#e0559b", "#e38b29")],
    [BLUE, "Use black on blue. It is hard to read.", centred(28, INK)],
    [C.paper, "Outline it.", (cx, cy) => { doc.save().translate(cx - 32, cy - 32).scale(1.6).path("M36 7H15a7.5 7.5 0 0 0 0 15h10a5.5 5.5 0 0 1 0 11H4").lineWidth(9).strokeColor(BLUE).stroke().path("M34.8 7H15a7.5 7.5 0 0 0 0 15h10a5.5 5.5 0 0 1 0 11H5.2").lineWidth(6.6).strokeColor(C.paper).stroke().restore(); }],
    [C.paper, "Crowd it with other text.", (cx, cy) => { centred(26, BLUE, INK)(cx, cy); text("BEST DEALS TODAY", cx - 90, cy - 30, { size: 13, font: "bold", width: 190, align: "center" }); text("CALL NOW", cx - 90, cy + 14, { size: 13, font: "bold", width: 190, align: "center" }); }],
  ];
  wrong.forEach(([bg, note, draw], i) => tile(M + (i % 3) * (third + 14), y + Math.floor(i / 3) * 172, third, 132, bg, note, draw));

  // 6. Colour
  y = page("Colour", "Blue leads.", "Black and white do the rest.");
  const ch = 320;
  box(M, y, 350, ch, BLUE, 18);
  text("Subupee blue", M + 22, y + 22, { size: 22, font: "semibold", color: WHITE, track: -0.04 });
  text("HEX #0022FF\nRGB 0 / 34 / 255\nPrint: CMYK 100 / 87 / 0 / 0, starting point only", M + 22, y + ch - 82, { size: 11, font: "medium", color: WHITE, lead: 0.5, width: 306 });
  const small: [string, string, string, string][] = [["Black", INK, "#0A0A0A", WHITE], ["White", WHITE, "#FFFFFF", INK], ["Paper grey", "#f0f0f0", "#F0F0F0", INK], ["Soft blue", "#7f8fff", "#7F8FFF", INK]];
  const cw = (INNER - 350 - 28) / 2, hh = (ch - 14) / 2;
  small.forEach(([name, hex, label, on], i) => {
    const x = M + 364 + (i % 2) * (cw + 14), yy = y + Math.floor(i / 2) * (hh + 14);
    box(x, yy, cw, hh, hex, 18);
    if (hex === WHITE) doc.roundedRect(x + 0.5, yy + 0.5, cw - 1, hh - 1, 18).lineWidth(1).strokeColor(C.line).stroke();
    text(name, x + 18, yy + 18, { size: 14, font: "semibold", color: on, width: cw - 36 });
    text(label, x + 18, yy + hh - 32, { size: 11, font: "medium", color: on, width: cw - 36 });
  });
  text("This blue is brighter on screen than ink can print. Ask your printer for a proof before a large order. Use soft blue only on black.", M, y + ch + 12, { size: 10.5, color: C.dim, width: INNER });

  // 7. Type
  y = page("Type", "Inter everywhere.", `${OFFICE_FONT} in Office files.`);
  box(M, y, 300, 330, INK, 18);
  text("Aa", M + 20, y + 46, { size: 170, font: "semibold", color: WHITE, track: -0.07, width: 270, lead: 0.05 });
  text("Inter is free from Google Fonts.", M + 22, y + 292, { size: 11, color: C.onDark, width: 260 });
  const tx = M + 330, tw = W - M - tx;
  let ty = y;
  for (const [use, sample, size, weight] of [["Titles: Semi Bold, tight spacing", "Your store starts here.", 34, "semibold"], ["Subtitles: Semi Bold", "One backend for web and apps", 18, "semibold"], ["Body text: Regular", "We write down what gets built, when, and for how much, then send one fixed quote.", 13, "regular"], ["Small labels: Medium", "Free intro call", 10, "medium"]] as const) {
    ty = text(use, tx, ty, { size: 9.5, font: "medium", color: BLUE, width: tw }) + 4;
    ty = text(sample, tx, ty, { size, font: weight, width: tw, track: size > 30 ? -0.05 : -0.02 }) + 12;
    rule(tx, ty, tw); ty += 13;
  }
  text(`Word, PowerPoint and email use ${OFFICE_FONT}, because most computers do not have Inter and would swap it for something else.`, tx, ty, { size: 11, color: C.dim, width: tw });

  // 8. Layout and voice
  y = page("Layout and voice", "Big titles, rounded tiles.", "Plain words.");
  box(M, y, 210, 150, BLUE, 22); box(M + 220, y, 150, 150, INK, 22); box(M, y + 160, 150, 150, C.paper, 22); box(M + 160, y + 160, 210, 150, "#e6e9ff", 22);
  text("Launch.", M + 18, y + 98, { size: 32, font: "semibold", color: WHITE, track: -0.05, width: 180 });
  pdf.mark(M + 265, y + 45, 60, WHITE);
  text("Two tones.", M + 16, y + 236, { size: 20, font: "semibold", track: -0.05, width: 125 });
  text("One idea.", M + 16, y + 260, { size: 20, font: "semibold", color: C.dim, track: -0.05, width: 125 });
  pdf.halftone(M + 210, y + 175, 120, 4.4, BLUE);
  text("Tiles sit close together, with corners of 18 to 38 px. Titles have a dark half and a grey half.", M, y + 320, { size: 10, color: C.dim, width: 370 });
  const vx = M + 410, vw = W - M - vx;
  text("Write like this", vx, y, { size: 10, font: "semibold", color: BLUE, width: vw / 2 - 10 });
  text("Not like this", vx + vw / 2, y, { size: 10, font: "semibold", color: C.dim, width: vw / 2 });
  let vy = y + 22;
  for (const [good, bad] of [["You get one written quote.", "We offer best-in-class pricing solutions."], ["You talk to the people writing the code.", "Synergy across our expert verticals."], ["We test on phone, tablet and desktop.", "100% bug-free, guaranteed."], ["Sample data", "Made-up results shown as real ones."]]) {
    rule(vx, vy, vw);
    const a = text(good, vx, vy + 11, { size: 12.5, font: "semibold", width: vw / 2 - 16 });
    const b = text(bad, vx + vw / 2, vy + 11, { size: 12.5, color: C.dim, width: vw / 2 });
    vy = Math.max(a, b) + 11;
  }
  rule(vx, vy, vw);
  text("Short sentences. Say what the client gets. Only claim what we can prove.", vx, vy + 14, { size: 11.5, font: "medium", width: vw });
  return pdf.save();
}
run(Promise.all([logos(), guide()]));
