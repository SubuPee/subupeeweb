import "server-only";
import { notFound, redirect } from "next/navigation";
import { query } from "@/lib/studio/db";
import { signInFor } from "@/lib/studio/signIn";

/** The portal does not exist for visitors until this is set. */
export const portalOn = process.env.PORTAL_ENABLED === "true";

/** Anyone on at least one project may sign in. Removing the last one ends the person's sessions at once. */
export const { startSignIn, finishSignIn, currentUser: currentClient, signOut } = signInFor({
  name: "portal",
  approved: async (email) => (await query("select 1 from project_people where email = $1 limit 1", [email.toLowerCase()])).length > 0,
});

/** Call this first in every portal page and action. Which projects the person may open is checked in projects.ts. */
export async function requireClient(): Promise<string> {
  if (!portalOn) notFound();
  const email = await currentClient();
  if (!email) redirect("/portal/sign-in");
  return email;
}
