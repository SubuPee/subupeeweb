/**
 * A stand-in for Vercel Blob, for trying files on this computer. Run: npm run studio:files
 * Then put these two lines in .env.local, and never in Vercel:
 *   VERCEL_BLOB_API_URL=http://127.0.0.1:5480
 *   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_local_test
 * It checks signed links the way the real service documents it. Files stay in .studio-files (not in Git).
 */
import { createHmac } from "node:crypto";
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer, type IncomingMessage } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = Number(process.env.PORT) || 5480, KEY = "vercel_blob_rw_local_test", SECRET = "local";
const dir = process.env.MEMORY ? mkdtempSync(join(tmpdir(), "studio-files-")) : "./.studio-files";
mkdirSync(dir, { recursive: true });
const sign = (key: string, text: string) => createHmac("sha256", key).update(text).digest("base64url");
const file = (path: string) => join(dir, encodeURIComponent(path));

async function body(req: IncomingMessage, max: number) {
  const parts: Buffer[] = [];
  let n = 0;
  for await (const p of req) { n += p.length; if (n <= max) parts.push(p); }
  return n > max ? null : Buffer.concat(parts);
}

createServer(async (req, res) => {
  const url = new URL(req.url!, `http://127.0.0.1:${PORT}`), q = url.searchParams;
  res.setHeader("Access-Control-Allow-Origin", "*"); res.setHeader("Access-Control-Allow-Headers", "*"); res.setHeader("Access-Control-Allow-Methods", "*");
  const json = (status: number, data: unknown) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(data)); };
  const no = (code: string, message = code, status = 400) => json(status, { error: { code, message } });
  if (req.method === "OPTIONS") return res.writeHead(204).end();
  if (req.method === "PUT") {
    const path = q.get("pathname") ?? "", token = q.get("vercel-blob-delegation") ?? "", [scope, seal] = token.split(".");
    if (!scope || sign(SECRET, scope) !== seal) return no("forbidden", "bad delegation", 403);
    const allowed = JSON.parse(Buffer.from(scope, "base64url").toString());
    const lines = [...q].filter(([k]) => k.startsWith("vercel-blob-") && !/delegation|signature/.test(k)).map(([k, v]) => `${k}=${v}`);
    const text = ["operation=put", `pathname=${path}`, ...lines].sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b))).join("\n");
    if (sign(sign(SECRET, token), text) !== q.get("vercel-blob-signature") || allowed.pathname !== path || !allowed.operations.includes("put")) return no("forbidden", "bad signature", 403);
    if (Date.now() > Math.min(allowed.validUntil, Number(q.get("vercel-blob-valid-until") ?? Infinity))) return no("client_token_expired", "Token expired");
    const data = await body(req, allowed.maximumSizeInBytes ?? Infinity).catch(() => undefined);
    if (data === undefined) return;
    if (data === null) return no("file_too_large", "the file length cannot be greater than allowed");
    if (existsSync(file(path)) && q.get("vercel-blob-allow-overwrite") !== "true") return no("bad_request", "This blob already exists");
    writeFileSync(`${file(path)}.part`, data); renameSync(`${file(path)}.part`, file(path));
    return json(200, { url: `${url.origin}/blob/${path}`, pathname: path });
  }
  // Everything else needs our own key.
  if (req.headers.authorization !== `Bearer ${KEY}`) return no("forbidden", "no key", 403);
  if (url.pathname === "/signed-token") {
    const wish = JSON.parse(String(await body(req, 1e5))), scope = Buffer.from(JSON.stringify({ storeId: "local", ...wish })).toString("base64url"), token = `${scope}.${sign(SECRET, scope)}`;
    return json(200, { delegationToken: token, clientSigningToken: sign(SECRET, token), validUntil: wish.validUntil });
  }
  if (url.pathname === "/delete") {
    for (const p of JSON.parse(String(await body(req, 1e6))).urls) rmSync(file(p), { force: true });
    return json(200, {});
  }
  if (url.pathname === "/list") return json(200, readdirSync(dir).map(decodeURIComponent)); // only for tests
  const path = q.get("url") ?? url.pathname.replace("/blob/", "");
  if (!existsSync(file(path))) return no("not_found", "not found", 404);
  const size = statSync(file(path)).size;
  if (q.has("url")) return json(200, { url: `${url.origin}/blob/${path}`, downloadUrl: "", pathname: path, size, contentType: "application/octet-stream", contentDisposition: "", cacheControl: "", uploadedAt: new Date(), etag: "x" });
  const range = /^bytes=(\d+)-(\d+)$/.exec(req.headers.range ?? ""), end = range ? Math.min(Number(range[2]), size - 1) : size - 1;
  res.writeHead(range ? 206 : 200, { "content-length": end + 1, "content-type": "application/octet-stream" });
  createReadStream(file(path), { end }).pipe(res);
}).listen(PORT, "127.0.0.1", () => console.log(`Studio test files: http://127.0.0.1:${PORT}`));
