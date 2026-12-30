import "server-only";
import { redirect } from "next/navigation";
import { IDLE_MINUTES } from "./labels";
import { signInFor } from "./signIn";

/** Who may sign in to the studio. Without STUDIO_EMAILS, only the mailbox that already receives every form. */
const allowed = (process.env.STUDIO_EMAILS || process.env.LEADS_TO_EMAIL || "subupee@gmail.com").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);

export const { startSignIn, finishSignIn, currentUser, signOut } = signInFor({ name: "studio", idle: IDLE_MINUTES, approved: async (email) => allowed.includes(email.toLowerCase()) });

/** Call this first in every studio page, action and download. */
export async function requireUser(): Promise<string> {
  const user = await currentUser();
  if (!user) redirect("/studio/sign-in");
  return user;
}
