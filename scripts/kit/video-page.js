// Runs inside Chrome (see video.ts). Draws the promo frame by frame, so every run gives the same film.
const FPS = 30, END = 30.4;
const BLUE = "#0022ff", INK = "#141414", PAPER = "#f5f5f5", SOFT = "#c3ccff", GREY = "#6a6a6a", ASH = "#a3a3a3", SAND = "#d9c7a8";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const out = (x) => 1 - (1 - clamp(x)) ** 4; // quick start, soft landing
const io = (x) => { x = clamp(x); return x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2; };
const at = (t, start, dur = 0.7) => out((t - start) / dur);
const mix = (a, b, p) => a + (b - a) * p;
const MARK = new Path2D("M36 7H15a7.5 7.5 0 0 0 0 15h10a5.5 5.5 0 0 1 0 11H4");
const TEE = new Path2D("M70 12c8 14 52 14 60 0l22 8c14 5 24 17 32 38l8 20-32 14-8-16v96c0 6-4 10-10 10H58c-6 0-10-4-10-10V76l-8 16L8 78l8-20c8-21 18-33 32-38z");

let c, W, H, tall, M, A; // canvas, size, margin, and the area for pictures
function setup(w, h) {
  const el = new OffscreenCanvas(w, h);
  c = el.getContext("2d", { alpha: false }); W = w; H = h; tall = h > w; M = tall ? 84 : 110;
  // Wide: words on the left, picture on the right. Tall: words on top, picture below, clear of the app buttons.
  A = tall ? { x: M, y: 740, w: W - M * 2, h: 800 } : { x: 1010, y: 150, w: 800, h: 780 };
  return el;
}
const font = (size, weight = 600) => { c.font = `${weight} ${size}px Inter`; c.letterSpacing = `${size * (size > 60 ? -0.055 : -0.03)}px`; };
function text(s, size, x, y, color, align = "left", weight) { font(size, weight); c.fillStyle = color; c.textAlign = "left"; const w = c.measureText(s).width; c.fillText(s, align === "right" ? x - w : align === "center" ? x - w / 2 : x, y); return w; }
function box(x, y, w, h, r, color) { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); c.fill(); }
/** Lines rise out of a mask, one after another, like the titles on the website. */
function title(t, start, lines, size, x = M, y = tall ? 250 : 300) {
  lines.forEach(([s, color], i) => {
    const p = at(t, start + i * 0.12, 0.9), base = y + i * size * 1.02;
    c.save(); c.beginPath(); c.rect(0, base - size * 0.92, W, size * 1.16); c.clip(); text(s, size, x, base + (1 - p) * size * 1.2, color); c.restore();
  });
}
function mark(x, y, h, color) { c.save(); c.translate(x, y); c.scale(h / 35, h / 35); c.translate(-3, -2.5); c.lineWidth = 9; c.strokeStyle = color; c.stroke(MARK); c.restore(); }
function faded(a, draw) { c.save(); c.globalAlpha *= clamp(a); draw(); c.restore(); }
const BIG = () => (tall ? 122 : 124);

// The halftone "S": home positions in a 40 x 40 square.
const DOTS = [];
{
  const seg = (u, v, a, b, y) => Math.hypot(u - clamp(u, a, b), v - y); let n = 1;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let v = 0; v < 40; v += 0.86) for (let u = 0; u < 40; u += 0.86)
    if ((u <= 36 && u >= 4 && Math.min(seg(u, v, 15, 36, 7), seg(u, v, 15, 25, 22), seg(u, v, 4, 25, 33)) < 4.5) || (u < 15 && Math.abs(Math.hypot(u - 15, v - 14.5) - 7.5) < 4.5) || (u > 25 && Math.abs(Math.hypot(u - 25, v - 27.5) - 5.5) < 4.5))
      DOTS.push([u, v, rnd() * 6.283, 20 + rnd() * 34, rnd() * 0.5]);
}
function halftone(t, x, y, size, color) {
  const k = size / 40; c.fillStyle = color; c.beginPath();
  for (const [u, v, a, d, wait] of DOTS) {
    const p = out((t - wait) / 1.5), px = x + (u + Math.cos(a) * d * (1 - p)) * k, py = y + (v + Math.sin(a) * d * (1 - p) + Math.sin(t * 1.6 + u * 0.28 + v * 0.1) * 0.16) * k, r = k * 0.86 * (0.2 + 0.24 * (u / 40)) * clamp(p * 1.4);
    c.moveTo(px + r, py); c.arc(px, py, r, 0, 6.2832);
  }
  c.fill();
}

const scenes = [
  { at: 0, bg: BLUE, draw(t) {
    const s = tall ? 900 : 940; halftone(t - 0.1, tall ? W - s + 60 : W - s + 30, tall ? 830 : 70, s, "#fff");
    title(t, 0.5, [["We build", "#fff"], ["online stores.", "#fff"]], BIG()); title(t, 1.6, [["And the apps", SOFT], ["that go with them.", SOFT]], BIG(), M, (tall ? 250 : 300) + BIG() * 2.04);
  } },
  { at: 4.6, bg: PAPER, draw(t) {
    title(t, 0.25, [["What do", INK], ["you sell?", INK]], BIG() * 1.25);
    const rows = ["Clothes", "Electronics", "Groceries", "Wholesale goods", "Retail and wholesale"], h = A.h / 5 - 14, step = h + 14;
    const pos = [1, 2, 3, 4].reduce((s, i) => s + io((t - 0.9 - i * 0.62) / 0.4), 0);
    rows.forEach((r, i) => box(A.x, A.y + i * step + (1 - at(t, 0.35 + i * 0.07)) * 260, A.w, h, 40, "#fff"));
    faded(at(t, 0.9, 0.4), () => box(A.x, A.y + pos * step, A.w, h, 40, BLUE));
    rows.forEach((r, i) => faded(at(t, 0.35 + i * 0.07), () => text(r, 58, A.x + 44, A.y + i * step + h / 2 + 20 + (1 - at(t, 0.35 + i * 0.07)) * 260, Math.abs(pos - i) < 0.5 && t > 1 ? "#fff" : INK)));
  } },
  { at: 9.2, bg: INK, draw(t) {
    const tees = [[BLUE, "12", "left in blue"], ["#ffffff", "7", "left in white"], [SAND, "0", "left in sand"]], turn = io((t - 1.5) / 0.6) + io((t - 2.9) / 0.6);
    title(t, 0.25, [["Every color has", "#fff"], ["its own stock.", "#fff"]], BIG());
    const nums = tall ? { x: M, y: 640 } : { x: M, y: 760 };
    c.save(); c.beginPath(); c.rect(0, nums.y - 190, W, 230); c.clip();
    tees.forEach(([, n, s], i) => { const y = nums.y + (i - turn) * 260 + (1 - at(t, 0.7)) * 260; const w = text(n, 220, nums.x - 8, y, i === 2 ? ASH : "#fff"); text(s, 52, nums.x + w + 22, y, i === 2 ? ASH : "#fff"); }); c.restore();
    const k = (tall ? 3.9 : 4.1);
    c.save(); c.beginPath(); c.rect(tall ? 0 : A.x - 60, 0, W, H); c.clip();
    tees.forEach(([color], i) => { const d = i - turn; if (Math.abs(d) > 1.2) return; c.save(); c.translate(A.x + A.w / 2 + d * 1100, A.y + (tall ? 60 : 0) + (1 - at(t, 0.4, 0.9)) * 700); c.rotate(d * 0.35 + Math.sin(t * 2.4) * 0.02); c.scale(k, k); c.translate(-100, 0); c.fillStyle = color; c.fill(TEE); c.restore(); }); c.restore();
    faded(at(t, 1) * 0.9, () => text("Sample numbers", 30, tall ? M : A.x + 20, tall ? 1640 : 990, ASH, "left", 500));
  } },
  { at: 13.9, bg: BLUE, draw(t) {
    title(t, 0.25, [["Order more.", "#fff"], ["Pay less", SOFT], ["per case.", SOFT]], BIG() * 1.08);
    const tiers = [[1, 64], [10, 57], [25, 51], [50, 45]], names = ["1–9", "10–24", "25–49", "50+"], n = Math.round(mix(1, 60, io((t - 1) / 2.6))), on = tiers.findLastIndex((x) => n >= x[0]), w = (A.w - 36) / 4;
    tiers.forEach(([, p], i) => { const h = (260 + (p - 45) * 21) * at(t, 0.5 + i * 0.09, 0.9), x = A.x + i * (w + 12), y = A.y + A.h - h; box(x, y, w, h, 40, i === on ? "#fff" : "#3350ff"); if (h > 190) { text(`$${p}`, 66, x + 26, y + 86, i === on ? BLUE : "#fff"); text(names[i], 34, x + 26, A.y + A.h - 34, i === on ? BLUE : SOFT); } });
    const y = tall ? 700 : 870; faded(at(t, 0.8), () => { const a = text(String(n), 150, M - 4, y, "#fff"); text(n === 1 ? "case" : "cases", 54, M + a + 18, y, "#fff"); });
    faded(at(t, 1) * 0.9, () => text("Sample prices", 30, A.x, A.y + A.h + 60, SOFT, "left", 500));
  } },
  { at: 18.3, bg: PAPER, draw(t) {
    title(t, 0.25, [["One store.", INK], ["Website, Android", GREY], ["and iPhone.", GREY]], tall ? 118 : 104);
    const cart = t > 2.1 ? 1 : 0, pop = 1 + 0.35 * Math.sin(clamp((t - 2.1) / 0.45) * Math.PI);
    // The same little shop at any size.
    const shop = (x, y, w, h, u, wide) => {
      c.save(); c.beginPath(); c.roundRect(x, y, w, h, 34 * u); c.clip(); c.fillStyle = "#fff"; c.fillRect(x, y, w, h);
      text("Your store", 34 * u, x + 28 * u, y + 62 * u, INK);
      c.save(); c.translate(x + w - 58 * u, y + 50 * u); c.scale(pop, pop); box(-28 * u, -28 * u, 56 * u, 56 * u, 28 * u, cart ? BLUE : INK); text(String(cart), 30 * u, 0, 11 * u, "#fff", "center"); c.restore();
      const n = wide ? 3 : 1, g = 16 * u, cw = (w - 56 * u - g * (n - 1)) / n, top = y + 104 * u, ch = h - 104 * u - 28 * u;
      ["#e6e9ff", "#efefef", "#f3eadb"].slice(0, n).forEach((bg, i) => { const cx = x + 28 * u + i * (cw + g); box(cx, top, cw, ch, 24 * u, bg); const k = Math.min(cw, ch * 0.7) / 250; c.save(); c.translate(cx + cw / 2 - 100 * k, top + ch * 0.4 - 95 * k); c.scale(k, k); c.fillStyle = [BLUE, INK, "#c9b48d"][i]; c.fill(TEE); c.restore();
        if (!wide) { const press = 1 - 0.12 * Math.sin(clamp((t - 1.95) / 0.3) * Math.PI); c.save(); c.translate(cx + cw / 2, top + ch - 50 * u); c.scale(press, press); box(-cw * 0.4, -30 * u, cw * 0.8, 60 * u, 30 * u, INK); text(cart ? "Added" : "Add", 28 * u, 0, 10 * u, "#fff", "center"); c.restore(); } });
      c.restore();
    };
    const phone = (x, y, w, h, d) => { const dy = (1 - at(t, d, 0.9)) * 900; box(x - 14, y - 14 + dy, w + 28, h + 28, 58, INK); shop(x, y + dy, w, h, 1.05, false); };
    const bw = tall ? A.w : 830, bh = tall ? 520 : 560, by = tall ? 690 : 130, bx = tall ? A.x : 990, dy = (1 - at(t, 0.4, 0.9)) * 900;
    box(bx - 10, by - 10 + dy, bw + 20, bh + 20, 44, "#dcdfea"); shop(bx, by + dy, bw, bh, tall ? 1.2 : 1.1, true);
    const py = tall ? 1010 : 440, ph = tall ? 560 : 530, pw = 300;
    phone(tall ? 220 : 1130, py, pw, ph, 0.7); phone(tall ? 580 : 1480, py + (tall ? 60 : 0), pw, ph, 0.85);
  } },
  { at: 22.8, bg: INK, draw(t) {
    title(t, 0.25, [["You pay in", "#fff"], ["three steps.", "#fff"], ["Not all at once.", ASH]], tall ? 122 : 116);
    const h = 230; [["40%", "when we start"], ["30%", "when you can try it"], ["30%", "when it is ready"]].forEach(([n, s], i) => { const p = at(t, 0.5 + i * 0.45, 0.8), y = A.y + (tall ? 0 : 30) + i * (h + 14); c.save(); c.beginPath(); c.rect(A.x, y, A.w * p, h); c.clip(); box(A.x, y, A.w, h, 46, i ? "#2b2b2b" : BLUE); text(n, 128, A.x + 40, y + 160, "#fff"); text(s, tall ? 48 : 44, A.x + 350, y + 132, "#fff"); c.restore(); });
  } },
  { at: 26.3, bg: BLUE, draw(t) {
    const s = tall ? 640 : 900, p = at(t, 0.1, 1.4); mark((tall ? 500 : 1060) + (1 - p) * 700, tall ? 830 : 90, s, "#3350ff");
    title(t, 0.3, [["Tell us what", "#fff"], ["you want", "#fff"], ["to build.", "#fff"], ["The first call", SOFT], ["is free.", SOFT]], BIG());
    faded(at(t, 1.1), () => { const y = tall ? 1540 : 905; mark(M, y, 70, "#fff"); text("subupee.com", 76, M + 96, y + 60, "#fff"); });
  } },
];

/** Each new scene slides up over the last one as a rounded sheet. */
function frame(t) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
  const i = scenes.findLastIndex((s) => t >= s.at), s = scenes[i], p = i ? io((t - s.at) / 0.7) : 1;
  const show = (x, time) => { c.fillStyle = x.bg; c.fillRect(0, 0, W, H); x.draw(time); };
  if (p < 1) {
    c.save(); c.translate(0, -p * 160); show(scenes[i - 1], t - scenes[i - 1].at); c.restore();
    c.fillStyle = scenes[i - 1].bg; c.fillRect(0, H - p * 160, W, 160);
    c.save(); c.translate(0, (1 - p) * H); c.beginPath(); c.roundRect(0, 0, W, H + 200, 90 * (1 - p)); c.clip();
  }
  show(s, t - s.at);
  if (p < 1) c.restore();
}

async function still(w, h, t) { const el = setup(w, h); frame(t); return el.convertToBlob({ type: "image/png" }); }
async function film(w, h) {
  const el = setup(w, h), chunks = [], samples = []; let config, bad;
  const enc = new VideoEncoder({
    output(k, meta) { if (meta?.decoderConfig) config = meta.decoderConfig; const b = new Uint8Array(k.byteLength); k.copyTo(b); chunks.push(b); samples.push([b.length, k.type === "key", k.timestamp]); },
    error(e) { bad = e; },
  });
  enc.configure({ codec: "avc1.640028", width: w, height: h, bitrate: 9e6, framerate: FPS, latencyMode: "quality", avc: { format: "avc" } });
  const total = Math.round(END * FPS);
  for (let n = 0; n < total && !bad; n++) {
    frame(n / FPS);
    const f = new VideoFrame(el, { timestamp: Math.round((n * 1e6) / FPS), duration: Math.round(1e6 / FPS) });
    enc.encode(f, { keyFrame: n % 60 === 0 }); f.close();
    while (enc.encodeQueueSize > 6) await new Promise((r) => setTimeout(r, 2));
  }
  await enc.flush(); if (bad) throw bad;
  const cs = config.colorSpace ?? {};
  return { data: new Blob(chunks), meta: { w, h, fps: FPS, samples, avcC: [...new Uint8Array(config.description)], color: { matrix: cs.matrix, primaries: cs.primaries, transfer: cs.transfer, full: cs.fullRange } } };
}
async function main() {
  try {
    await document.fonts.load("600 40px Inter"); await document.fonts.load("500 40px Inter");
    const { jobs } = await (await fetch("/jobs")).json();
    for (const j of jobs) {
      if (j.at !== undefined) { await fetch(`/save?name=${j.name}`, { method: "POST", body: await still(j.w, j.h, j.at) }); continue; }
      const { data, meta } = await film(j.w, j.h);
      await fetch(`/meta?name=${j.name}`, { method: "POST", body: JSON.stringify(meta) }); await fetch(`/film?name=${j.name}`, { method: "POST", body: data });
    }
    await fetch("/done", { method: "POST" });
  } catch (e) { await fetch("/done", { method: "POST", body: String(e?.stack ?? e) }); }
}
main();
