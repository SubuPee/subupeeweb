import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { checkCode, requestCode } from "@/app/studio/actions";
import SignIn from "@/components/studio/SignIn";
import { Mark } from "@/components/ui";
import { currentUser } from "@/lib/studio/auth";
import { dbReady } from "@/lib/studio/db";

export const metadata: Metadata = { title: "Sign in" };
export const instant = false;

export default async function Page() {
  if (await currentUser().catch(() => null)) redirect("/studio");
  return (
    <main className="st-door">
      <div className="st-door-art" aria-hidden="true"><Mark /></div>
      <div className="st-door-form">
        {dbReady ? <SignIn title="Studio" lead="For the Subupee team. We send a code to your email, so there is no password." request={requestCode} check={checkCode} /> : <><h1 className="st-title">Almost ready.</h1><p className="dim">The studio needs its database first. The steps are in the project README, under “Studio”.</p></>}
      </div>
    </main>
  );
}
