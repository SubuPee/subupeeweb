/** Social media pictures and captions. Run: npm run generate:kit */
import { mkdirSync, writeFileSync } from "node:fs";
import { industries } from "../../src/data/industries";
import { BLUE, DIR, email, halftoneSvg, host, INK, logoSvg, markSvg, payments, plans, png, run, WHITE, word } from "./shared";

const OUT = `${DIR}/social`;
const PAPER = "#f5f5f5", SOFT = "#c3ccff", PALE = "#e6e9ff", GREY = "#6a6a6a", DIM_DARK = "#a3a3a3";
const W = 1080, H = 1350, M = 84;

/* ---------- Drawing. Text becomes outlines, so it looks the same on every computer. ---------- */
type Tone = { bg: string; ink: string; dim: string };
const blue: Tone = { bg: BLUE, ink: WHITE, dim: SOFT }, white: Tone = { bg: PAPER, ink: INK, dim: GREY }, black: Tone = { bg: "#141414", ink: WHITE, dim: DIM_DARK };
const line = (s: string, size: number, x: number, y: number, fill: string, o: { weight?: number; track?: number; align?: "right" | "center"; max?: number } = {}) => {
  const { weight = 600, track = size > 60 ? -0.06 : -0.03 } = o;
  const w = word(s, size, 0, 0, track, weight).width;
  if (w > (o.max ?? W - M * 2) + 1) throw new Error(`Too wide (${Math.round(w)}): ${s}`);
  return `<path d="${word(s, size, o.align === "right" ? x - w : o.align === "center" ? x - w / 2 : x, y, track, weight).d}" fill="${fill}"/>`;
};
const rect = (x: number, y: number, w: number, h: number, r: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
const put = (svg: string, x: number, y: number, h: number) => { const [, w0, h0] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/)!; return `<g transform="translate(${x} ${y}) scale(${h / Number(h0)})">${svg.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g><!--${w0}-->`; };
const svg = (w: number, h: number, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const TEE = "M70 12c8 14 52 14 60 0l22 8c14 5 24 17 32 38l8 20-32 14-8-16v96c0 6-4 10-10 10H58c-6 0-10-4-10-10V76l-8 16L8 78l8-20c8-21 18-33 32-38z";
const STOOL = "M52 56h96a10 10 0 0 1 0 20H52a10 10 0 0 1 0-20zM64 76h14l-14 128H50zM122 76h14l14 128h-14zM62 136h76v9H62z";
const shape = (d: string, x: number, y: number, k: number, fill: string) => `<path transform="translate(${x} ${y}) scale(${k})" d="${d}" fill="${fill}"/>`;

/** Every post: title at the top, picture in the middle, logo and address at the bottom. */
function post(t: Tone, title: string[], rest: string[], body: string, size = 104) {
  const all = [...title.map((s) => [s, t.ink]), ...rest.map((s) => [s, t.dim])];
  return svg(W, H, rect(0, 0, W, H, 0, t.bg) + body
    + all.map(([s, c], i) => line(s, size, M - 4, 84 + size * 0.78 + i * size, c)).join("")
    + put(logoSvg(t.bg === PAPER ? BLUE : WHITE, t.ink), M, H - 118, 40) + line(host, 30, W - M, H - 88, t.dim, { align: "right" }));
}
const sample = (t: Tone, y = 1180) => line("Sample prices", 24, M, y, t.dim, { weight: 500 });

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const [launch, suite] = plans.filter((p) => p.from).map((p) => money(p.from!.USD));

const posts: { name: string; art: string; caption: string }[] = [
  {
    name: "hello",
    art: post(blue, ["We build", "online stores."], ["And the apps", "that go with them."], put(halftoneSvg(900, 17, WHITE), 400, 470, 700)),
    caption: `Hello from Subupee.\n\nWe build online stores, and the Android and iPhone apps that go with them.\n\nSelling to shoppers, to shops, or both? Tell us about it: ${host}`,
  },
  {
    name: "what-do-you-sell",
    art: post(white, ["What do", "you sell?"], [], industries.map((x, i) => rect(M, 400 + i * 150, W - M * 2, 136, 34, i === 0 ? BLUE : WHITE) + line(x.name, 46, M + 40, 400 + i * 150 + 84, i === 0 ? WHITE : INK, { max: 830 })).join(""), 128),
    caption: `Selling dresses is not like selling vegetables.\n\nSo we have a ready-made store for each: fashion, electronics, grocery, wholesale, and retail with wholesale. Your brand goes on top.\n\nWhich one is yours? See all five at ${host}/industries`,
  },
  {
    name: "stock-for-every-size",
    art: post(black, ["12 left in blue."], ["None in sand."], [[BLUE, 72, "12"], ["#ffffff", 395, "7"], ["#d9c7a8", 717, "0"]].map(([c, x, n]) => shape(TEE, Number(x), 450, 1.45, c as string) + line(String(n), 150, Number(x) + 145, 930, n === "0" ? DIM_DARK : WHITE, { align: "center" })).join("")
      + line("Every color and size has its own stock,", 38, M, 1060, WHITE, { weight: 500 }) + line("so nobody orders what you don’t have.", 38, M, 1112, WHITE, { weight: 500 }) + line("Sample numbers", 24, M, 1180, DIM_DARK, { weight: 500 }), 118),
    caption: "Nothing annoys a shopper like \"sorry, that size is gone\" after they have paid.\n\nIn our fashion store, every color and size has its own stock count. When it reaches zero, the button says so.\n\nHow do you keep track of sizes today?",
  },
  {
    name: "starting-prices",
    art: post(white, ["What does", "it cost?"], [], rect(M, 420, W - M * 2, 330, 48, WHITE) + line("Web store", 40, M + 48, 510, INK) + line("from", 40, M + 48, 688, GREY) + line(launch, 170, M + 150, 690, INK)
      + rect(M, 768, W - M * 2, 330, 48, BLUE) + line("Web store with Android and iPhone apps", 40, M + 48, 858, WHITE) + line("from", 40, M + 48, 1036, SOFT) + line(suite, 170, M + 150, 1038, WHITE), 128),
    caption: `We show our starting prices, so you can plan before you call.\n\nA web store starts at ${launch}. A web store with Android and iPhone apps starts at ${suite}. Your own price comes in writing before any work begins.\n\nWhat each one includes: ${host}/#pricing`,
  },
  {
    name: "order-more-pay-less",
    art: post(blue, ["Order more."], ["Pay less per case."], [[64, "1–9"], [57, "10–24"], [51, "25–49"], [45, "50+"]].map(([p, n], i) => { const h = 260 + (Number(p) - 45) * 20, x = M + i * 231; return rect(x, 1110 - h, 219, h, 40, i === 3 ? WHITE : "#3350ff") + line(`$${p}`, 76, x + 28, 1110 - h + 94, i === 3 ? BLUE : WHITE) + line(String(n), 34, x + 28, 1076, i === 3 ? BLUE : SOFT); }).join("") + sample(blue), 118),
    caption: "Still sending trade prices as a spreadsheet?\n\nIn a wholesale store, buyers log in, choose how many cases they want, and the price drops by itself. No calls, no old price lists.",
  },
  {
    name: "same-product-two-buyers",
    art: post(white, ["Same stool."], ["Two buyers."], rect(M, 400, 450, 700, 48, WHITE) + shape(STOOL, M + 65, 440, 1.6, "#c98f4e") + line("Shopper", 38, M + 40, 950, GREY) + line("$160", 118, M + 36, 1056, INK)
      + rect(M + 462, 400, 450, 700, 48, BLUE) + [0, 1, 2, 3, 4, 5].map((i) => shape(STOOL, M + 486 + (i % 3) * 134, 450 + Math.floor(i / 3) * 190, 0.68, "#ffffff")).join("") + line("Trade buyer", 38, M + 502, 950, SOFT) + line("$112", 118, M + 498, 1056, WHITE) + sample(white), 128),
    caption: "You can sell to shoppers and to shops from one website.\n\nShoppers see the retail price. Trade buyers log in and see theirs. You keep one catalog and one stock count.",
  },
  {
    name: "pay-in-three-steps",
    art: post(black, ["You pay in", "three steps."], ["Not all at once."], payments.map(([n, when], i) => rect(M, 470 + i * 216, (W - M * 2) * (i ? 0.78 : 1), 202, 44, i ? "#2b2b2b" : BLUE) + line(n, 124, M + 40, 470 + i * 216 + 145, WHITE) + line(when, 40, M + 330, 470 + i * 216 + 116, i ? "#d0d0d0" : WHITE)).join("")),
    caption: "Paying for a website all at once is a leap of faith. So we split it.\n\n40% when we start. 30% when you can try it on a private link. 30% when it is ready to hand over.",
  },
  {
    name: "five-things-to-have-ready",
    art: post(white, ["Building a store?"], ["Have these ready."], ["Your logo and brand colors", "A product list, even a rough one", "The payment service you use", "The delivery company you use", "Links to stores you like"].map((s, i) => rect(M, 388 + i * 150, 104, 104, 52, i === 0 ? BLUE : INK) + line(String(i + 1), 50, M + 52, 388 + i * 150 + 69, WHITE, { align: "center" }) + line(s, 48, M + 140, 388 + i * 150 + 68, INK, { max: 780 })).join(""), 108),
    caption: "Thinking about an online store? These five things help anyone give you a faster, clearer quote, whoever you choose.\n\n1. Your logo and brand colors\n2. A product list, even a rough one\n3. The payment service you use\n4. The delivery company you use\n5. Links to stores you like\n\nSave this for later.",
  },
  {
    name: "tell-us",
    art: post(blue, ["Tell us what", "you want to build."], ["The first call", "is free."], put(markSvg("#3350ff"), 520, 560, 610)),
    caption: `Have a store or an app in mind? Tell us about it in a few lines, even if the idea is still rough.\n\nThe first call is free and takes about 15 minutes.\n\n${host}\n${email}`,
  },
];

/* ---------- Banners, profile picture and Instagram highlight covers ---------- */
/** Text stays right of the lower left corner, where LinkedIn puts the profile picture. */
function banner(w: number, h: number, size: number, x: number, dots: number) {
  const o = { max: dots - x }, mid = h / 2 - size * 0.35;
  return svg(w, h, rect(0, 0, w, h, 0, BLUE) + put(halftoneSvg(900, 16, "#7f8fff"), dots, -h * 0.3, h * 1.6)
    + line("We build online stores.", size, x, mid, WHITE, o) + line("And the apps that go with them.", size, x, mid + size * 1.04, SOFT, o) + line(host, size * 0.42, x + 2, mid + size * 2, WHITE, o));
}
const profile = svg(1080, 1080, rect(0, 0, 1080, 1080, 0, BLUE) + put(markSvg(WHITE), 305, 290, 500));
const ICONS: Record<string, string> = {
  stores: "M150 190h300l-24 250a30 30 0 0 1-30 27H204a30 30 0 0 1-30-27zM225 190v-20a75 75 0 0 1 150 0v20",
  apps: "M195 100h210a35 35 0 0 1 35 35v330a35 35 0 0 1-35 35H195a35 35 0 0 1-35-35V135a35 35 0 0 1 35-35zM270 440h60",
  process: "M120 420h110V300h120V180h130",
  prices: "M130 130h160l190 190a30 30 0 0 1 0 42L362 480a30 30 0 0 1-42 0L130 290zM220 220h1",
  contact: "M120 150h360a30 30 0 0 1 30 30v220a30 30 0 0 1-30 30H300l-100 80v-80h-80a30 30 0 0 1-30-30V180a30 30 0 0 1 30-30z",
};
const cover = (d: string, bg: string) => svg(1080, 1920, rect(0, 0, 1080, 1920, 0, bg) + `<path transform="translate(390 810) scale(0.5)" d="${d}" fill="none" stroke="#fff" stroke-width="44" stroke-linecap="round" stroke-linejoin="round"/>`);

async function social() {
  mkdirSync(`${OUT}/posts`, { recursive: true }); mkdirSync(`${OUT}/instagram-highlights`, { recursive: true });
  const files: [string, string, number][] = [
    ...posts.map((p, i): [string, string, number] => [`posts/${i + 1}-${p.name}`, p.art, W]),
    ["linkedin-company-cover", banner(4200, 700, 150, 980, 3020), 4200],
    ["linkedin-personal-banner", banner(1584, 396, 46, 440, 1130), 3168],
    ["profile-picture", profile, 1080],
    ...Object.entries(ICONS).map(([name, d], i): [string, string, number] => [`instagram-highlights/${name}`, cover(d, i % 2 ? INK : BLUE), 1080]),
  ];
  for (const [name, art, width] of files) writeFileSync(`${OUT}/${name}.png`, await png(art, width, 72));
  writeFileSync(`${OUT}/captions.txt`, `Captions for the nine posts. Post them in this order, from 1 to 9.\nEach caption is ready to copy.\n\n${posts.map((p, i) => `---------- ${i + 1}. ${p.name} ----------\n\n${p.caption}\n`).join("\n")}`);
  console.log(`${OUT}: ${files.length} pictures and the captions`);
}
run(social());
