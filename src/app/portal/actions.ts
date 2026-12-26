"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import type { SignInState } from "@/app/studio/actions";
import { mailReady } from "@/lib/mailer";
import { finishSignIn, portalOn, requireClient, signOut, startSignIn } from "@/lib/portal/auth";
import { notice } from "@/lib/portal/emails";
import { addFromClient, finishMyFile, removeMyFile, startMyFile, type Told } from "@/lib/portal/projects";

/** Open to the internet, so each one checks who is asking. addFromClient() checks the project. */
const OFF = "The portal is not open yet.";

export async function requestCode(_: SignInState, form: FormData): Promise<SignInState> {
  if (!portalOn) return { step: "email", error: OFF };
  const email = z.email().max(200).safeParse(String(form.get("email") ?? "").trim());
  if (!email.success) return { step: "email", error: "Enter a valid email address." };
  if (!mailReady) return { step: "email", error: "We cannot send codes right now. Please try again later." };
  const start = await startSignIn(email.data).catch((e: Error) => { console.error("[portal] Sign-in failed:", e.message); return null; });
  if (start === null) return { step: "email", error: "Something is not working on our side. Please try again in a minute." };
  if (start === false) return { step: "email", error: "Too many tries. Please wait an hour." };
  // Sent after the answer, so known and unknown addresses take the same time.
  if (start.mail) { const { mail } = start; after(() => mail().catch(() => console.error("[portal] A sign-in code could not be sent."))); }
  return { step: "code", email: email.data };
}
export async function checkCode(prev: SignInState, form: FormData): Promise<SignInState> {
  if (!portalOn) return { step: "email", error: OFF };
  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  const ok = code.length === 8 && await finishSignIn(code).catch((e: Error) => { console.error("[portal] Sign-in failed:", e.message); return false; });
  if (!ok) return { ...prev, step: "code", error: "That code is wrong or no longer works. After five tries you need a new one." };
  redirect("/portal");
}
export async function leave() {
  await signOut(false);
  redirect("/portal/sign-in");
}

export type Sent = { ok: true } | { ok: false; error: string };
const note = z.string().max(5000).transform((s) => s.replace(/\u0000/g, "").replace(/\r\n/g, "\n").trim());

function tellUs(project: string, tell: Told | null) {
  if (tell) after(() => notice(project, tell).catch(() => console.error("[portal] We were not emailed about what a client sent. It is in the studio.")));
}
async function add(project: string, kind: "message" | "approved" | "changes", text: string, step?: string): Promise<Sent> {
  await requireClient();
  const t = note.safeParse(text);
  if (!t.success || (kind !== "approved" && !t.data)) return { ok: false, error: "Write something first, up to 5,000 characters." };
  const r = await addFromClient(project, kind, t.data, step);
  if (!r.ok) return r;
  tellUs(project, r.tell);
  refresh();
  return { ok: true };
}
export async function reply(project: string, text: string): Promise<Sent> { return add(project, "message", text); }
export async function answer(project: string, step: string, kind: "approved" | "changes", text: string): Promise<Sent> {
  return add(project, z.enum(["approved", "changes"]).parse(kind), text, z.uuid().parse(step));
}

/** A file takes two steps: a link to store it, then a check of what arrived. In between it goes straight to storage. */
export async function startFile(project: string, name: string, size: number) {
  await requireClient();
  return startMyFile(project, z.string().max(1000).parse(name), z.number().parse(size));
}
export async function finishFile(project: string, file: string): Promise<Sent> {
  await requireClient();
  const r = await finishMyFile(project, file);
  if (!r.ok) return r;
  tellUs(project, r.tell);
  refresh();
  return { ok: true };
}
export async function removeFile(project: string, file: string) {
  await requireClient();
  await removeMyFile(project, file);
  refresh();
}
