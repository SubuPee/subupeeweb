"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { portalOn } from "@/lib/portal/auth";
import { invite, update } from "@/lib/portal/emails";
import { requireUser } from "@/lib/studio/auth";
import { STEP_STATUSES, type StepStatus } from "@/lib/studio/labels";
import * as projects from "@/lib/studio/projects";

/** As in actions.ts: each one checks who is asking and what was sent. */
const uuid = z.uuid();
const words = (max: number) => z.string().max(max).transform((s) => s.replace(/\u0000/g, "").replace(/\r\n/g, "\n").trim());
const address = z.email().max(200).transform((s) => s.toLowerCase());
export type Done = { ok: boolean; note?: string };

/** Sends one email per person, so nobody sees the others' addresses. Says who was missed. */
async function sendAll(id: string, send: (email: string, project: string) => Promise<unknown>, needsPortal = true): Promise<string> {
  if (needsPortal && !portalOn) return "No email was sent, because the portal is switched off.";
  const { name, people } = await projects.mailList(id);
  if (!people.length) return "No email was sent, because no one is on this project yet.";
  const sent = await Promise.allSettled(people.map((p) => send(p.email, name)));
  const missed = people.filter((_, i) => sent[i].status === "rejected").map((p) => p.email);
  return missed.length ? `The email did not reach: ${missed.join(", ")}.` : `Emailed ${people.map((p) => p.email).join(", ")}.`;
}

export async function newProject(name: string, quoteId?: string) {
  await requireUser();
  const id = await projects.createProject(words(160).parse(name), quoteId ? uuid.parse(quoteId) : undefined);
  if (id) redirect(`/studio/projects/${id}`);
}
export async function saveProject(id: string, data: { name: string; client: string; target: string; note: string }): Promise<Done> {
  await requireUser();
  const v = z.object({ name: words(160), client: words(160), target: z.union([z.literal(""), z.iso.date()]), note: words(10_000) }).safeParse(data);
  if (!v.success || !v.data.name) return { ok: false, note: "Enter a project name and a real date, or leave the date empty." };
  await projects.updateProject(uuid.parse(id), { ...v.data, target: v.data.target || null });
  refresh();
  return { ok: true, note: "Saved" };
}
export async function openProject(id: string, open: boolean) {
  await requireUser();
  await projects.setOpen(uuid.parse(id), z.boolean().parse(open));
  refresh();
}
export async function removeProject(id: string) {
  await requireUser();
  await projects.deleteProject(uuid.parse(id));
  redirect("/studio/projects");
}
export async function seen(id: string) {
  await requireUser();
  await projects.markSeen(uuid.parse(id));
}

export async function addPerson(id: string, email: string, name: string): Promise<Done> {
  await requireUser();
  const e = address.safeParse(email.trim());
  if (!e.success) return { ok: false, note: "Enter a valid email address." };
  await projects.addPerson(uuid.parse(id), e.data, words(100).parse(name));
  refresh();
  return { ok: true };
}
export async function removePerson(id: string, email: string) {
  await requireUser();
  await projects.removePerson(uuid.parse(id), address.parse(email));
  refresh();
}
export async function sendInvite(id: string, email: string): Promise<Done> {
  await requireUser();
  if (!portalOn) return { ok: false, note: "The portal is switched off, so no invitation was sent." };
  const { name, people } = await projects.mailList(uuid.parse(id)), to = address.parse(email);
  if (!people.some((p) => p.email === to)) return { ok: false, note: "This person is no longer on the project." };
  try { await invite(to, name); } catch { return { ok: false, note: `The email to ${to} did not go out. Please try again.` }; }
  await projects.markInvited(id, to);
  refresh();
  return { ok: true, note: `Invitation sent to ${to}.` };
}

export async function saveSteps(id: string, steps: { id: string | null; title: string; detail: string }[]): Promise<Done> {
  await requireUser();
  const v = z.array(z.object({ id: uuid.nullable(), title: words(120).refine(Boolean), detail: words(1000) })).max(30).safeParse(steps);
  if (!v.success) return { ok: false, note: "Give every step a name of up to 120 characters." };
  await projects.saveSteps(uuid.parse(id), v.data);
  refresh();
  return { ok: true };
}
export async function setStep(id: string, step: string, status: StepStatus) {
  await requireUser();
  await projects.setStep(uuid.parse(id), uuid.parse(step), z.enum(Object.keys(STEP_STATUSES) as [StepStatus, ...StepStatus[]]).parse(status));
  refresh();
}

export async function postUpdate(id: string, text: string, email: boolean): Promise<Done> {
  await requireUser();
  const v = words(5000).safeParse(text), project = uuid.parse(id);
  if (!v.success || !v.data) return { ok: false, note: "Write something first, up to 5,000 characters." };
  await projects.addPost(project, v.data);
  const note = email === true ? await sendAll(project, (to, name) => update(to, project, name, v.data), false) : "";
  refresh();
  return { ok: true, note: `Posted. ${note}`.trim() };
}
export async function removePost(id: string, post: string) {
  await requireUser();
  await projects.deletePost(uuid.parse(id), uuid.parse(post));
  refresh();
}
export async function shareDocument(id: string, doc: string, email: boolean): Promise<Done> {
  await requireUser();
  const project = uuid.parse(id), d = await projects.shareDocument(project, uuid.parse(doc));
  if (!d) return { ok: false, note: "This one cannot be shared here. It may be in another project." };
  const note = email === true ? await sendAll(project, (to, name) => update(to, project, name, `Your ${d.kind} ${d.number} is ready on your project page.`)) : "";
  refresh();
  return { ok: true, note: `Shared. ${note}`.trim() };
}
export async function unshareDocument(id: string, doc: string) {
  await requireUser();
  await projects.unshareDocument(uuid.parse(id), uuid.parse(doc));
  refresh();
}

export async function startFile(id: string, name: string, size: number) {
  await requireUser();
  return projects.startOurFile(uuid.parse(id), z.string().max(1000).parse(name), z.number().parse(size));
}
export async function finishFile(id: string, file: string): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireUser();
  const r = await projects.finishOurFile(uuid.parse(id), uuid.parse(file));
  refresh();
  return r.ok ? { ok: true } : r;
}
export async function removeFile(id: string, file: string) {
  await requireUser();
  await projects.removeAnyFile(uuid.parse(id), uuid.parse(file));
  refresh();
}
/** One email for everything sent together. */
export async function emailFiles(id: string, files: string[]): Promise<Done> {
  await requireUser();
  const project = uuid.parse(id), names = await projects.fileNames(project, z.array(uuid).min(1).max(200).parse(files));
  if (!names.length) return { ok: false, note: "No email was sent, because the files are no longer there." };
  return { ok: true, note: await sendAll(project, (to, name) => update(to, project, name, `New on your project page: ${names.join(", ")}`)) };
}
