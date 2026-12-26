import "server-only";
import { retention } from "@/data/siteData";
import { dbReady, query, tx } from "./db";
import { cleanName, looksRight, MAX_PROJECT, refusal } from "./fileTypes";
import { eraseFiles, filesOn, openFile, uploadLink } from "./storage";

/**
 * Files in a project. This checks no one: it is called only from src/lib/portal/projects.ts, after access(),
 * and src/lib/studio/projects.ts, after requireUser().
 * A file is stored first, then checked, and only then shown ("ready"). Anything else is erased.
 */
export type Sender = { email: string; name: string; client: boolean };
export type Started = { ok: true; id: string; link: string } | { ok: false; error: string };
export type Finished = { ok: true; name: string; project: string; quiet: boolean } | { ok: false; error: string };
const LINK_MINUTES = 30, GONE = "This project is no longer available, or it is closed.";
/** In every query a client can start: still on the project, and the project is open. */
const may = "(not $3::boolean or (p.open and exists (select 1 from project_people m where m.project_id = p.id and m.email = $2)))";

export async function startFile(project: string, by: Sender, rawName: string, size: number): Promise<Started> {
  if (!filesOn) return { ok: false, error: "Files cannot be sent right now." };
  const name = cleanName(rawName), no = refusal(rawName, size);
  if (no) return { ok: false, error: no };
  await tidyFiles();
  const made = await tx(async (c) => {
    // The lock stops files sent together from passing the limits.
    if (!(await c.query(`select 1 from projects p where p.id = $1 and ${may} for update`, [project, by.email, by.client])).rowCount) return GONE;
    const { rows: [n] } = await c.query<{ bytes: string; mine: number; sent: string }>("select coalesce(sum(size) filter (where project_id = $1), 0) as bytes, count(*) filter (where email = $2 and from_client and created_at > now() - interval '1 hour')::int as mine, coalesce(sum(size) filter (where email = $2 and from_client and created_at > now() - interval '1 hour'), 0) as sent from project_files", [project, by.email]);
    if (Number(n.bytes) + size > MAX_PROJECT) return "This project has no room left: all its files together can be 500 MB. Remove some first.";
    // Removed files count here too, so the store cannot be filled by sending and removing.
    if (by.client && (n.mine >= 60 || Number(n.sent) + size > MAX_PROJECT)) return "That is a lot of files for one hour. Please wait a little.";
    const { rows: [f] } = await c.query<{ id: string }>("insert into project_files (project_id, from_client, email, sender, name, size) values ($1, $2, $3, $4, $5, $6) returning id", [project, by.client, by.email, by.name, name, size]);
    return { id: f.id };
  });
  if (typeof made === "string") return { ok: false, error: made };
  try { return { ok: true, id: made.id, link: await uploadLink(made.id, size, LINK_MINUTES) }; }
  catch (e) {
    console.error("[files] No upload link:", (e as Error).message);
    await query("delete from project_files where id = $1", [made.id]);
    return { ok: false, error: "File storage is not working right now. Please try again later." };
  }
}

/** Looks at what really arrived. A program renamed to .jpg does not get through. */
export async function finishFile(project: string, by: Sender, id: string): Promise<Finished> {
  const [f] = await query<{ name: string; size: string }>("select name, size from project_files where id = $1 and project_id = $2 and email = $3 and from_client = $4 and not ready and created_at > now() - interval '45 minutes'", [id, project, by.email, by.client]);
  if (!f) return { ok: false, error: "This file was not found. Please send it again." };
  let fits = false;
  try {
    const file = await openFile(id, AbortSignal.timeout(15_000), 512);
    if (!file) return { ok: false, error: `"${f.name}" did not arrive. Please send it again.` };
    fits = file.size === Number(f.size) && looksRight(f.name, await beginning(file.stream));
  } catch (e) {
    console.error("[files] Not checked:", (e as Error).message);
    return { ok: false, error: "File storage is not working right now. Please try again later." };
  }
  if (!fits) { await drop("id = $1", [id]); return { ok: false, error: `"${f.name}" is not the kind of file its name says, so it was not kept.` }; }
  return tx(async (c): Promise<Finished> => {
    const { rows: [p] } = await c.query<{ name: string; quiet: boolean }>(
      `select name, coalesce(noticed_at > now() - interval '10 minutes' and (seen_at is null or seen_at < noticed_at), false) as quiet from projects p where p.id = $1 and ${may} for update`, [project, by.email, by.client]);
    if (!p || !(await c.query("update project_files set ready = true, created_at = now() where id = $1 and project_id = $2 and not ready", [id, project])).rowCount) return { ok: false, error: GONE };
    if (by.client) await c.query(`update projects set client_at = now()${p.quiet ? "" : ", noticed_at = now()"} where id = $1`, [project]);
    return { ok: true, name: f.name, project: p.name, quiet: p.quiet };
  });
}

async function beginning(stream: ReadableStream<Uint8Array>) {
  const reader = stream.getReader(), out = new Uint8Array(512);
  let n = 0;
  while (n < 512) {
    const { done, value } = await reader.read();
    if (done) break;
    const part = value.subarray(0, 512 - n);
    out.set(part, n); n += part.length;
  }
  reader.cancel().catch(() => {});
  return out.subarray(0, n);
}

/** Clients can remove what they sent themselves; we can remove anything. Also used to cancel. */
export async function removeFile(project: string, by: Sender, id: string) {
  await drop(`id = $1 and project_id = $4 and (not $3::boolean or (from_client and email = $2 and exists (select 1 from projects p where p.id = $4 and ${may})))`, [id, by.email, by.client, project]);
}

/** The whole project with its files. Its quotes and invoices stay in the studio, no longer shared. */
export async function eraseProject(id: string) {
  // Closed first, so that a client cannot add a file in between.
  await query("update projects set open = false where id = $1", [id]);
  await drop("project_id = $1", [id]);
  await tx(async (c) => {
    await c.query("update documents set shared = false, project_id = null where project_id = $1", [id]);
    await c.query("delete from projects where id = $1", [id]);
    await c.query("delete from portal_sessions where email not in (select email from project_people)");
  });
}
/** Deletes projects that were closed as long ago as the Privacy Policy says. Opening one again stops the clock. */
export async function tidyProjects() {
  if (!dbReady) return;
  try {
    for (const p of await query<{ id: string }>(`select id from projects where not open and closed_at < now() - interval '${retention.projects} months' limit 20`)) await eraseProject(p.id);
  } catch (e) { console.error("[studio] Closed projects not deleted yet:", (e as Error).message); }
  await tidyFiles();
}

/** Out of the project at once. The row stays an hour longer, until no upload link for it can still work. */
async function drop(where: string, params: unknown[]) {
  const rows = await query<{ id: string }>(`update project_files set project_id = null, ready = false, name = '', sender = '', created_at = now() where ${where} returning id`, params);
  await eraseFiles(rows.map((r) => r.id)).catch((e: Error) => console.error("[files] Not erased yet, will be tried again:", e.message));
}

/** Erases uploads that were never finished, and tries again what could not be erased before. */
export async function tidyFiles() {
  if (!filesOn) return;
  try {
    const rows = await query<{ id: string }>("select id from project_files where not ready and created_at < now() - interval '1 hour' limit 100");
    if (!rows.length) return;
    await eraseFiles(rows.map((r) => r.id));
    await query("delete from project_files where not ready and id = any($1::uuid[])", [rows.map((r) => r.id)]);
  } catch (e) { console.error("[files] Clean-up failed:", (e as Error).message); }
}

/** Always a download, never a page: a harmful file cannot run on our site. */
export async function sendFile(project: string, id: string, stop: AbortSignal): Promise<Response> {
  const [f] = await query<{ name: string }>("select name from project_files where id = $1 and project_id = $2 and ready", [id, project]);
  let file: Awaited<ReturnType<typeof openFile>> = null;
  try { file = f ? await openFile(id, stop) : null; }
  catch (e) { console.error("[files] Not sent:", (e as Error).message); return new Response("File storage is not working right now. Please try again later.", { status: 503 }); }
  if (!f || !file) return new Response("Not found.", { status: 404 });
  const plain = f.name.replace(/[^\x20-\x7e]|["\\%]/g, "_"), full = encodeURIComponent(f.name).replace(/['()*]/g, (x) => `%${x.charCodeAt(0).toString(16).toUpperCase()}`);
  return new Response(file.stream, { headers: {
    "Content-Type": "application/octet-stream", "Content-Length": String(file.size), "Content-Disposition": `attachment; filename="${plain}"; filename*=UTF-8''${full}`,
    "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
  } });
}
