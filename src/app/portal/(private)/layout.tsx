import Link from "next/link";
import { cookies } from "next/headers";
import { SignOut } from "@/components/portal/ClientTools";
import { Mark } from "@/components/ui";
import { requireClient } from "@/lib/portal/auth";

export const instant = false;

export default async function PrivateLayout({ children }: { children: React.ReactNode }) {
  await cookies();
  const email = await requireClient();
  return (
    <>
      <header className="st-bar"><Link href="/portal" className="st-brand"><span className="tile"><Mark /></span>Subupee</Link><SignOut email={email} /></header>
      <main className="st-main">{children}</main>
    </>
  );
}
