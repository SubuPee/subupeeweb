/**
 * The 30-second promo, wide and tall, with no sound. Run: npm run generate:video
 * Google Chrome draws and compresses the frames (scripts/kit/video-page.js), so no video program is needed.
 * Set CHROME to its path if it is not in the usual place. STILLS=folder saves test pictures instead.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { DIR, run } from "./shared";

type Meta = { w: number; h: number; fps: number; samples: [number, boolean, number][]; avcC: number[]; color: { matrix?: string; primaries?: string; transfer?: string; full?: boolean } };

/* ---------- MP4 file: one H.264 track, index first so it starts playing at once ---------- */
const u32 = (...n: number[]) => { const b = Buffer.alloc(n.length * 4); n.forEach((x, i) => b.writeUInt32BE(x, i * 4)); return b; };
const u16 = (...n: number[]) => { const b = Buffer.alloc(n.length * 2); n.forEach((x, i) => b.writeUInt16BE(x, i * 2)); return b; };
const atom = (type: string, ...body: Buffer[]) => { const b = Buffer.concat(body); return Buffer.concat([u32(b.length + 8), Buffer.from(type, "latin1"), b]); };
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);
function mp4({ w, h, fps, samples, avcC, color }: Meta, data: Buffer) {
  const n = samples.length, group = 30;
  samples.forEach(([, , ts], i) => { if (Math.abs(ts - (i * 1e6) / fps) > 2) throw new Error(`Frame ${i} is out of order`); });
  if (samples.reduce((s, x) => s + x[0], 0) !== data.length) throw new Error("Frame sizes do not add up");
  const code = (v: string | undefined, map: Record<string, number>) => map[v ?? ""] ?? 1;
  const colr = atom("colr", Buffer.from("nclx"), u16(code(color.primaries, { bt709: 1, smpte170m: 6 }), code(color.transfer, { bt709: 1, smpte170m: 6, "iec61966-2-1": 13 }), code(color.matrix, { bt709: 1, smpte170m: 6 })), Buffer.from([color.full ? 128 : 0]));
  const entry = atom("avc1", Buffer.alloc(6), u16(1), Buffer.alloc(16), u16(w, h), u32(0x480000, 0x480000, 0), u16(1), Buffer.alloc(32), u16(24, 0xffff), atom("avcC", Buffer.from(avcC)), colr);
  const groups = Math.ceil(n / group), last = n - (groups - 1) * group, keys = samples.flatMap((s, i) => (s[1] ? [i + 1] : []));
  const ftyp = atom("ftyp", Buffer.from("isom"), u32(512), Buffer.from("isomiso2avc1mp41"));
  const moov = (from: number) => {
    const offsets: number[] = []; let at = from;
    samples.forEach(([size], i) => { if (i % group === 0) offsets.push(at); at += size; });
    const stbl = atom("stbl", atom("stsd", u32(0, 1), entry), atom("stts", u32(0, 1, n, 1)), atom("stss", u32(0, keys.length, ...keys)),
      atom("stsc", last === group || groups === 1 ? u32(0, 1, 1, Math.min(n, group), 1) : u32(0, 2, 1, group, 1, groups, last, 1)), atom("stsz", u32(0, 0, n, ...samples.map((s) => s[0]))), atom("stco", u32(0, groups, ...offsets)));
    const minf = atom("minf", atom("vmhd", u32(1, 0, 0)), atom("dinf", atom("dref", u32(0, 1), atom("url ", u32(1)))), stbl);
    const mdia = atom("mdia", atom("mdhd", u32(0, 0, 0, fps, n), u16(0x55c4, 0)), atom("hdlr", u32(0, 0), Buffer.from("vide"), u32(0, 0, 0), Buffer.from("Video\0")), minf);
    const ms = Math.round((n / fps) * 1000);
    return atom("moov", atom("mvhd", u32(0, 0, 0, 1000, ms, 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, Buffer.alloc(24), u32(2)),
      atom("trak", atom("tkhd", u32(3, 0, 0, 1, 0, ms, 0, 0), u16(0, 0, 0, 0), MATRIX, u32(w * 65536, h * 65536)), mdia));
  };
  const head = ftyp.length + moov(0).length + 8;
  return Buffer.concat([ftyp, moov(head), u32(data.length + 8), Buffer.from("mdat"), data]);
}

const usual = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"];

async function video() {
  const chrome = process.env.CHROME ?? usual.find((x) => existsSync(x));
  if (!chrome) throw new Error("Google Chrome was not found. Set CHROME to its path.");
  const stills = process.env.STILLS, OUT = stills ?? `${DIR}/video`;
  mkdirSync(OUT, { recursive: true });
  const sizes = [{ name: "Subupee-Promo-Wide", w: 1920, h: 1080 }, { name: "Subupee-Promo-Tall", w: 1080, h: 1920 }];
  const jobs = (s: (typeof sizes)[number]) => (stills
    ? (process.env.TIMES ?? "0.7,3.8,4.95,6.6,8.8,10.6,12.2,13.6,15.6,18,19.6,22.3,24.6,26,28.5,30.3").split(",").map((t) => ({ ...s, name: `${s.w > s.h ? "w" : "t"}-${t.padStart(5, "0")}`, at: Number(t) }))
    : [s, { ...s, name: `${s.name}-Cover`, at: 3.9 }]);
  const require = createRequire(path.resolve("package.json"));
  const inter = (weight: number) => readFileSync(require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff2`));
  const page = `<!doctype html><meta charset="utf-8"><style>${[500, 600].map((x) => `@font-face{font-family:Inter;font-weight:${x};src:url(/font-${x})}`).join("")}</style><script src="/page.js"></script>`;

  // One Chrome for each shape, so both are ready in about the time of one.
  await Promise.all(sizes.map((size) => new Promise<void>((resolve, reject) => {
    const meta: Record<string, Meta> = {}, profile = mkdtempSync(path.join(tmpdir(), "subupee-video-"));
    const server = createServer((req, res) => {
      const url = new URL(req.url!, "http://localhost"), name = path.basename(url.searchParams.get("name") ?? "");
      if (req.method === "GET") {
        const body = url.pathname === "/jobs" ? JSON.stringify({ jobs: jobs(size) }) : url.pathname === "/page.js" ? readFileSync("scripts/kit/video-page.js") : url.pathname.startsWith("/font-") ? inter(Number(url.pathname.slice(6))) : page;
        res.setHeader("content-type", url.pathname === "/page.js" ? "text/javascript" : url.pathname === "/" ? "text/html" : "application/octet-stream"); res.end(body); return;
      }
      const parts: Buffer[] = [];
      req.on("data", (d) => parts.push(d)).on("end", () => {
        const body = Buffer.concat(parts); res.end("ok");
        try {
          if (url.pathname === "/meta") meta[name] = JSON.parse(body.toString());
          else if (url.pathname === "/save") writeFileSync(`${OUT}/${name}.png`, body);
          else if (url.pathname === "/film") { const file = mp4(meta[name], body); writeFileSync(`${OUT}/${name}.mp4`, file); console.log(`${OUT}/${name}.mp4: ${meta[name].samples.length} frames, ${(file.length / 1e6).toFixed(1)} MB`); }
          else if (url.pathname === "/done") end(body.length ? new Error(body.toString()) : undefined);
        } catch (e) { end(e as Error); }
      });
    });
    let browser: ReturnType<typeof spawn> | undefined;
    const timer = setTimeout(() => end(new Error("The video took longer than 5 minutes")), 300_000);
    const end = (e?: Error) => { clearTimeout(timer); browser?.kill(); server.close(); server.closeAllConnections(); setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch { /* Chrome is still closing; the system clears it later */ } if (e) reject(e); else resolve(); }, 700); };
    server.listen(0, "127.0.0.1", () => { browser = spawn(chrome, ["--headless=new", "--no-first-run", "--disable-background-timer-throttling", `--user-data-dir=${profile}`, `http://127.0.0.1:${(server.address() as AddressInfo).port}/`]); });
  })));
}
run(video());
