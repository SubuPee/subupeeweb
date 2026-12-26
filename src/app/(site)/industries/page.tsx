import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Motion from "@/components/Motion";
import { Arrow, CtaButton } from "@/components/ui";
import { industries } from "@/data/industries";
import { storefronts } from "@/data/previews";

export const metadata: Metadata = {
  title: "Industries",
  description: "Ready-made online stores for fashion, electronics, grocery, wholesale, and retail and wholesale together, by Subupee Infotech.",
  alternates: { canonical: "/industries" },
};

export default function IndustriesPage() {
  return (
    <>
      <main id="top" className="page">
        <section className="page-hero wrap">
          <nav className="crumbs" aria-label="Breadcrumb" data-reveal>
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Industries</span>
          </nav>
          <p className="kicker">Industries</p>
          <h1 className="page-title" data-split>What do you sell? <span className="dim">Start from a store made for it.</span></h1>
          <div className="page-hero-foot">
            <p className="page-lead dim" data-reveal>Selling dresses is not like selling vegetables. Each of these stores is already set up for its trade, ready for your brand.</p>
            <div className="hero-ctas" data-reveal>
              <CtaButton href="/#onboard" sub="Free intro call · No obligation">Start a project</CtaButton>
              <CtaButton href="/#pricing" tone="white">See pricing</CtaButton>
            </div>
          </div>
        </section>
        <section className="wrap ind-list" aria-label="All industries">
          <ul className="ind-grid" data-grid>
            {industries.map((x, i) => (
              <li key={x.slug}>
                <Link href={`/industries/${x.slug}`} className="ind-card">
                  <Image src={storefronts[x.id].cover} alt="" fill preload={i < 2} sizes={i < 2 ? "(max-width: 700px) 92vw, 50vw" : "(max-width: 700px) 92vw, 33vw"} />
                  <span className="ind-go" aria-hidden="true"><Arrow /></span>
                  <span className="ind-name">{x.name}</span>
                  <span>{x.short}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="dim ind-note">Photos are illustrative. Selling something else? <Link href="/services">See our custom services</Link>.</p>
        </section>
      </main>
      <Motion />
    </>
  );
}
