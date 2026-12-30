import Link from "next/link";
import IdleSignOut from "@/components/studio/IdleSignOut";
import StudioNav from "@/components/studio/StudioNav";
import { Mark } from "@/components/ui";
import { requireUser } from "@/lib/studio/auth";

// Nothing here is prepared in advance: every visit is checked first.
export const instant = false;

export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <>
      <header className="st-bar">
        <Link href="/studio" className="st-brand"><span className="tile"><Mark /></span>Studio</Link>
        <StudioNav user={user} />
      </header>
      <main className="st-main">{children}</main>
      <IdleSignOut />
    </>
  );
}
