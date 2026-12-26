import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import SignIn from "@/components/studio/SignIn";
import { Mark } from "@/components/ui";
import { currentClient, portalOn } from "@/lib/portal/auth";
import { checkCode, requestCode } from "../actions";

export const metadata: Metadata = { title: "Sign in" };
export const instant = false;

export default async function Page() {
  await cookies(); // decided on each visit, never when the site is built
  if (!portalOn) notFound();
  if (await currentClient().catch(() => null)) redirect("/portal");
  return (
    <main className="st-door">
      <div className="st-door-art" aria-hidden="true"><Mark /></div>
      <div className="st-door-form"><SignIn title="Your project" lead="For Subupee clients. Use the email address you gave us. We send you a code, so there is no password." request={requestCode} check={checkCode} /><p className="dim pt-legal">How we handle your data: <a href="/privacy">Privacy Policy</a> and <a href="/terms">Terms of Use</a>.</p></div>
    </main>
  );
}
