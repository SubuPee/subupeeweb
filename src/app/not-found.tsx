import type { Metadata } from "next";
import Motion from "@/components/Motion";
import SiteShell from "@/components/SiteShell";
import { CtaButton } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteShell>
      <main id="top" className="page">
        <section className="page-hero wrap">
          <h1 className="page-title">This page does not exist. <span className="dim">The rest of the site does.</span></h1>
          <div className="page-hero-foot"><p className="page-lead dim">The address may have changed or have a typing mistake.</p><div className="hero-ctas"><CtaButton href="/">Go to the home page</CtaButton></div></div>
        </section>
      </main>
      <Motion />
    </SiteShell>
  );
}
