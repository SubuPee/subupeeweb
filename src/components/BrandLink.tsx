"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/data/siteData";
import { scrollPage } from "@/lib/scroller";
import { Mark } from "./ui";

/** The logo. Opens the home page; on the home page itself, where the link alone would do nothing, it glides back to the top. */
export default function BrandLink({ onHome }: { onHome?: () => void }) {
  const home = usePathname() === "/";
  return (
    <Link href="/" className="bar brand" aria-label={`${site.name} home`} onClick={(e) => {
      onHome?.();
      if (!home || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (location.hash) history.replaceState(history.state, "", "/");
      scrollPage(0, !matchMedia("(prefers-reduced-motion: reduce)").matches);
    }}>
      <span className="tile"><Mark /></span>
      <span className="brand-name">{site.name.toUpperCase()}</span>
    </Link>
  );
}
