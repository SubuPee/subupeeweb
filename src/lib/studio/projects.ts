import "server-only";
import { retention } from "@/data/siteData";
import { isId, readView } from "@/lib/portal/projects";
import { requireUser } from "./auth";
import { query, tx } from "./db";
import { eraseProject, finishFile, removeFile, startFile } from "./files";
import type { Kind } from "./gst";
import { FIRST_STEPS, type StepStatus } from "./labels";

/** Projects as we see them. Clients read theirs through src/lib/portal/projects.ts. */
export type Person = { email: string; name: string; invited_at: Date | null };
export type Project = { id: string; name: string; client: string; open: boolean; target: string | null; note: string; unseen: boolean; gone_on?: string | null };
const UNSEEN = "coalesce(client_at > coalesce(seen_at, 'epoch'), false) as unseen";

export async function listProjects() {
  await requireUser();
  return query<Project & { people: number; now: string | null; now_status: StepStatus | null }>(
    `select p.id, p.name, p.client, p.open, p.target::text, '' as note, ${UNSEEN}, (select count(*)::int from project_people m where m.project_id = p.id) as people, s.title as now, s.status as now_status
     from projects p left join lateral (select title, status from project_steps where project_id = p.id and status in ('review', 'active') order by status = 'review' desc, position limit 1) s on true
     order by p.open desc, unseen desc, p.created_at desc limit 300`);
}
export async function getProject(id: string) {
  await requireUser();
  if (!isId(id)) return null;
  const [[project], people, view, free] = await Promise.all([
    query<Project>(`select id, name, client, open, target::text, note, ${UNSEEN}, (closed_at + interval '${retention.projects} months')::date::text as gone_on from projects where id = $1`, [id]),
    query<Person>("select email, name, invited_at from project_people where project_id = $1 order by added_at", [id]),
    readView(id),
    // Numbered ones that are not in another client's project.
    query<{ id: string; kind: Kind; number: string; name: string; mine: boolean; email: string }>("select id, kind, number, data->'client'->>'name' as name, project_id is not null as mine, data->'client'->>'email' as email from documents where number is not null and status <> 'cancelled' and not shared and (project_id is null or project_id = $1) order by project_id is null, issued_on desc, number desc limit 200", [id]),
  ]);
  return project && view ? { project, people, view, free } : null;
}

/** From a numbered quote, the quote is put in the project but not shown to the client yet. */
export async function createProject(name: string, quoteId?: string): Promise<string | null> {
  await requireUser();
  return tx(async (c) => {
    let client = "";
    if (quoteId) {
      const { rows: [q] } = await c.query<{ client: string; project_id: string | null }>("select data->'client'->>'name' as client, project_id from documents where id = $1 and kind = 'quote' and number is not null and status <> 'cancelled' for update", [quoteId]);
      if (!q) return null;
      if (q.project_id) return q.project_id;
      client = q.client;
    }
    const { rows: [p] } = await c.query<{ id: string }>("insert into projects (name, client) values ($1, $2) returning id", [name || client || "New project", client]);
    await c.query("insert into project_steps (project_id, position, title, status) select $1, n, t, case when n = 1 then 'active' else 'waiting' end from unnest($2::text[]) with ordinality as x (t, n)", [p.id, FIRST_STEPS]);
    if (quoteId) await c.query("update documents set project_id = $1 where id = $2", [p.id, quoteId]);
    return p.id;
  });
}
export async function updateProject(id: string, v: { name: string; client: string; target: string | null; note: string }) {
  await requireUser();
  await query("update projects set name = $2, client = $3, target = $4, note = $5 where id = $1", [id, v.name, v.client, v.target, v.note]);
}
export async function setOpen(id: string, open: boolean) {
  await requireUser();
  await query("update projects set open = $2, closed_at = case when $2 then null else coalesce(closed_at, now()) end where id = $1", [id, open]);
}
export async function deleteProject(id: string) {
  await requireUser();
  await eraseProject(id);
}
export async function markSeen(id: string) {
  await requireUser();
  await query("update projects set seen_at = now() where id = $1", [id]);
}

export async function addPerson(id: string, email: string, name: string) {
  await requireUser();
  await query("insert into project_people (project_id, email, name) select id, $2, $3 from projects where id = $1 on conflict (project_id, email) do update set name = $3", [id, email.toLowerCase(), name]);
}
export async function removePerson(id: string, email: string) {
  await requireUser();
  await query("delete from project_people where project_id = $1 and email = $2", [id, email]);
  await query("delete from portal_sessions where email = $1 and email not in (select email from project_people)", [email]);
}
export async function markInvited(id: string, email: string) {
  await requireUser();
  await query("update project_people set invited_at = now() where project_id = $1 and email = $2", [id, email]);
}

/** Titles, details and order. The status is left alone, so a client's approval made meanwhile is never undone. */
export async function saveSteps(id: string, steps: { id: string | null; title: string; detail: string }[]) {
  await requireUser();
  await tx(async (c) => {
    if (!(await c.query("select 1 from projects where id = $1 for update", [id])).rowCount) return;
    await c.query("delete from project_steps where project_id = $1 and not (id = any($2::uuid[]))", [id, steps.flatMap((s) => s.id ?? [])]);
    for (const [i, s] of steps.entries()) {
      if (s.id) await c.query("update project_steps set title = $3, detail = $4, position = $5 where id = $1 and project_id = $2", [s.id, id, s.title, s.detail, i]);
      else await c.query("insert into project_steps (project_id, position, title, detail) values ($1, $2, $3, $4)", [id, i, s.title, s.detail]);
    }
  });
}
export async function setStep(id: string, step: string, status: StepStatus) {
  await requireUser();
  await query("update project_steps set status = $3 where id = $2 and project_id = $1", [id, step, status]);
}

export async function addPost(id: string, text: string) {
  const email = await requireUser();
  await query("insert into project_posts (project_id, from_client, email, name, kind, text) select id, false, $2, 'Subupee', 'message', $3 from projects where id = $1", [id, email, text]);
}
export async function deletePost(id: string, post: string) {
  await requireUser();
  // Only our own messages: what the client wrote or approved stays as a record.
  await query("delete from project_posts where id = $2 and project_id = $1 and not from_client", [id, post]);
}

/** A document can be in one project only, so it can never show up for two clients. */
export async function shareDocument(id: string, doc: string): Promise<{ kind: Kind; number: string } | null> {
  await requireUser();
  const [row] = await query<{ kind: Kind; number: string }>("update documents set project_id = $1, shared = true where id = $2 and number is not null and (project_id is null or project_id = $1) and exists (select 1 from projects where id = $1) returning kind, number", [id, doc]);
  return row ?? null;
}
export async function unshareDocument(id: string, doc: string) {
  await requireUser();
  await query("update documents set shared = false, project_id = null where id = $2 and project_id = $1", [id, doc]);
}
const us = async () => ({ email: await requireUser(), name: "Subupee", client: false });
export const startOurFile = async (id: string, name: string, size: number) => startFile(id, await us(), name, size);
export const finishOurFile = async (id: string, file: string) => finishFile(id, await us(), file);
export const removeAnyFile = async (id: string, file: string) => removeFile(id, await us(), file);
/** The names of files that are really in this project, for the email about them. */
export async function fileNames(id: string, files: string[]) {
  await requireUser();
  return (await query<{ name: string }>("select name from project_files where project_id = $1 and ready and not from_client and id = any($2::uuid[]) order by created_at", [id, files])).map((f) => f.name);
}
/** For emails: who is on the project and what it is called. */
export async function mailList(id: string) {
  await requireUser();
  const [[p], people] = await Promise.all([query<{ name: string }>("select name from projects where id = $1", [id]), query<Person>("select email, name, invited_at from project_people where project_id = $1", [id])]);
  return { name: p?.name ?? "", people };
}
