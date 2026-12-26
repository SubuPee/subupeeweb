import "server-only";
import type { Doc } from "@/lib/studio/documents";
import { query, tx } from "@/lib/studio/db";
import { finishFile, removeFile, sendFile, startFile, type Started } from "@/lib/studio/files";
import { totals, type Kind } from "@/lib/studio/gst";
import type { DocStatus, StepStatus } from "@/lib/studio/labels";
import { currentClient, portalOn, requireClient } from "./auth";

/**
 * What clients may read and do. Everything goes through `access`, which finds a project only when the
 * signed-in person is on it. Someone else's project looks exactly like one that does not exist.
 */
export type Step = { id: string; title: string; detail: string; status: StepStatus };
export type Post = { id: string; created_at: Date; from_client: boolean; name: string; kind: "message" | "approved" | "changes"; step: string; text: string };
export type SharedDoc = { id: string; kind: Kind; number: string; status: DocStatus; issued_on: string; due_on: string; total: number; currency: "USD" | "AED" | "GBP" | "EUR" | "INR" };
/** `mine`: the person looking sent it, so they can remove it. */
export type ProjectFile = { id: string; created_at: Date; from_client: boolean; sender: string; name: string; size: number; mine: boolean };
export type ProjectView = { id: string; name: string; client: string; open: boolean; target: string | null; steps: Step[]; posts: Post[]; docs: SharedDoc[]; files: ProjectFile[] };
export const isId = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s);

async function access(id: string): Promise<{ email: string; name: string; open: boolean } | null> {
  const email = await requireClient();
  if (!isId(id)) return null;
  const [row] = await query<{ name: string; open: boolean }>("select m.name, p.open from projects p join project_people m on m.project_id = p.id where p.id = $1 and m.email = $2", [id, email]);
  return row ? { email, name: row.name || email, open: row.open } : null;
}

/**
 * Only what a client may see, column by column. The private note is never read here. It checks nobody:
 * call it after `access`, or after requireUser() for the studio's "See as client".
 */
export async function readView(id: string, me = ""): Promise<ProjectView | null> {
  const [[p], steps, posts, docs, files] = await Promise.all([
    query<Omit<ProjectView, "steps" | "posts" | "docs" | "files">>("select id, name, client, open, target::text from projects where id = $1", [id]),
    query<Step>("select id, title, detail, status from project_steps where project_id = $1 order by position", [id]),
    query<Post>("select id, created_at, from_client, name, kind, step, text from project_posts where project_id = $1 order by created_at desc limit 300", [id]),
    query<Pick<Doc, "id" | "kind" | "status" | "data"> & { number: string; issued_on: string; due_on: string }>("select id, kind, number, status, data, issued_on::text, due_on::text from documents where project_id = $1 and shared and number is not null order by issued_on desc, number desc", [id]),
    query<Omit<ProjectFile, "size"> & { size: string }>("select id, created_at, from_client, case when from_client then sender else '' end as sender, name, size, (from_client and email = $2) as mine from project_files where project_id = $1 and ready order by created_at desc limit 500", [id, me]),
  ]);
  if (!p) return null;
  // Only the total leaves the server, not the whole document.
  return { ...p, steps, posts, files: files.map((f) => ({ ...f, size: Number(f.size) })), docs: docs.map(({ data, ...d }) => ({ ...d, currency: data.currency, total: totals(data, data.seller?.state ?? "").total })) };
}

export async function myProjects() {
  const email = await requireClient();
  return query<{ id: string; name: string; client: string; open: boolean; now: string | null }>(
    `select p.id, p.name, p.client, p.open, (select title from project_steps s where s.project_id = p.id and s.status in ('review', 'active') order by s.status = 'review' desc, position limit 1) as now
     from projects p join project_people m on m.project_id = p.id where m.email = $1 order by p.open desc, p.created_at desc`, [email]);
}
export async function myProject(id: string): Promise<{ me: string; view: ProjectView } | null> {
  const me = await access(id), view = me && (await readView(id, me.email));
  return me && view ? { me: me.name, view } : null;
}
/** One shared quote or invoice, for its PDF. Undefined when nobody is signed in. */
export async function myDocument(id: string, doc: string): Promise<Doc | null | undefined> {
  if (!portalOn || !(await currentClient())) return undefined;
  if (!isId(doc) || !(await access(id))) return null;
  const [row] = await query<Doc>("select id, kind, number, status, data, issued_on::text, due_on::text, enquiry_id, quote_id, project_id, updated_at from documents where id = $1 and project_id = $2 and shared and number is not null", [doc, id]);
  return row ?? null;
}

/* Files. Each one goes through access() first; files.ts checks again inside its own lock. */
export async function myFile(id: string, file: string, stop: AbortSignal): Promise<Response> {
  if (!portalOn) return new Response("Not found.", { status: 404 });
  if (!(await currentClient())) return new Response("Please sign in first.", { status: 401 });
  return isId(file) && (await access(id)) ? sendFile(id, file, stop) : new Response("Not found.", { status: 404 });
}
export async function startMyFile(id: string, name: string, size: number): Promise<Started> {
  const me = await access(id);
  return me ? startFile(id, { ...me, client: true }, name, size) : { ok: false, error: GONE };
}
export async function finishMyFile(id: string, file: string): Promise<Result> {
  const me = await access(id);
  if (!me || !isId(file)) return { ok: false, error: GONE };
  const r = await finishFile(id, { ...me, client: true }, file);
  return r.ok ? { ok: true, tell: r.quiet ? null : { project: r.project, from: me.name, what: "sent a file", text: r.name } } : r;
}
export async function removeMyFile(id: string, file: string) {
  const me = await access(id);
  if (me && isId(file)) await removeFile(id, { ...me, client: true }, file);
}

export type Told = { project: string; from: string; what: string; text: string };
type Result = { ok: true; tell: Told | null } | { ok: false; error: string };
const CLOSED = "This project is closed, so nothing can be added.", GONE = "This project is no longer available.";

/** Adds a message, or an answer to a step that waits for approval. `tell` is set when we should get an email. */
export async function addFromClient(id: string, kind: Post["kind"], text: string, step?: string): Promise<Result> {
  const me = await access(id);
  if (!me) return { ok: false, error: GONE };
  return tx(async (c): Promise<Result> => {
    // The lock puts answers sent at the same moment in a queue, so a step is only answered once.
    const { rows: [p] } = await c.query<{ name: string; open: boolean; quiet: boolean }>(
      "select name, open, coalesce(noticed_at > now() - interval '10 minutes' and (seen_at is null or seen_at < noticed_at), false) as quiet from projects where id = $1 for update", [id]);
    if (!p?.open) return { ok: false, error: CLOSED };
    // Checked again inside the lock: the person may have been removed a moment ago.
    if (!(await c.query("select 1 from project_people where project_id = $1 and email = $2", [id, me.email])).rowCount) return { ok: false, error: GONE };
    const { rows: [n] } = await c.query<{ n: number }>("select count(*)::int as n from project_posts where project_id = $1 and email = $2 and from_client and created_at > now() - interval '1 hour'", [id, me.email]);
    if (n.n >= 30) return { ok: false, error: "That is a lot of messages for one hour. Please wait a little." };
    let title = "";
    if (kind !== "message") {
      const { rows: [s] } = await c.query<{ title: string }>("update project_steps set status = $3 where id = $1 and project_id = $2 and status = 'review' returning title", [step, id, kind === "approved" ? "done" : "active"]);
      if (!s) return { ok: false, error: "This step has already been answered or has changed. Reload the page to see it." };
      title = s.title;
    }
    await c.query("insert into project_posts (project_id, from_client, email, name, kind, step, text) values ($1, true, $2, $3, $4, $5, $6)", [id, me.email, me.name, kind, title, text]);
    // One email is enough until we have looked, for up to 10 minutes. An answer to a step always sends one.
    const tell = kind !== "message" || !p.quiet;
    await c.query(`update projects set client_at = now()${tell ? ", noticed_at = now()" : ""} where id = $1`, [id]);
    return { ok: true, tell: tell ? { project: p.name, from: me.name, text, what: kind === "message" ? "sent a message" : kind === "approved" ? `approved "${title}"` : `asked for changes to "${title}"` } : null };
  });
}
