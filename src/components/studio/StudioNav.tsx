"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { leave } from "@/app/studio/actions";

const LINKS = [["Enquiries", "/studio", /^\/studio(\/enquiries.*)?$/], ["Projects", "/studio/projects", /projects/], ["Quotes", "/studio/quotes", /quotes/], ["Invoices", "/studio/invoices", /invoices/], ["Settings", "/studio/settings", /settings/]] as const;

export default function StudioNav({ user }: { user: string }) {
  const path = usePathname();
  // After signing out, the Back button must not bring private pages back from memory.
  useEffect(() => {
    const shown = (e: PageTransitionEvent) => { if (e.persisted) location.reload(); };
    addEventListener("pageshow", shown);
    return () => removeEventListener("pageshow", shown);
  }, []);
  return (
    <>
      <nav aria-label="Studio">{LINKS.map(([label, href, here]) => <Link key={href} href={href} aria-current={here.test(path) ? "page" : undefined}>{label}</Link>)}</nav>
      <form action={leave.bind(null, false)} className="st-out"><span className="dim">{user}</span><button className="st-link">Sign out</button></form>
    </>
  );
}
