import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CtaAction from "@/components/CtaAction";
import FaqGroups from "@/components/FaqGroups";
import Motion from "@/components/Motion";
import Seam from "@/components/Seam";
import IndustryDemo from "@/components/sections/IndustryDemo";
import { StartPrice } from "@/components/sections/PlanPrice";
import { ShopStage } from "@/components/sections/StorefrontShowcase";
import { Arrow, CtaButton } from "@/components/ui";
import { industries } from "@/data/industries";
import { pricing, templates } from "@/data/siteData";

type Props = { params: Promise<{ slug: string }> };

// All five pages are prerendered, as in /services/[slug].
export const instant = false;

export function generateStaticParams() {
  return industries.map((x) => ({ slug: x.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const x = industries.find((i) => i.slug === slug);
  return x ? { title: x.title.replace(/\.$/, ""), description: x.intro, alternates: { canonical: `/industries/${slug}` } } : {};
}

export default async function IndustryPage({ params }: Props) {
  const { slug } = await params;
  const i = industries.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const x = industries[i];
  const next = industries[(i + 1) % industries.length];
  const t = templates.find((y) => y.id === x.id)!;

  return (
    <>
      <main id="top" className="page">
        <section className="page-hero wrap">
          <nav className="crumbs" aria-label="Breadcrumb" data-reveal>
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            <Link href="/industries">Industries</Link><span aria-hidden="true">/</span>
            <span aria-current="page">{x.name}</span>
          </nav>
          <p className="kicker">{t.audience === "B2C" ? "For shoppers" : t.audience === "B2B" ? "For trade buyers" : "For both"}</p>
          <h1 className="page-title" data-split>{x.title} <span className="dim">{x.sub}</span></h1>
          <div className="page-hero-foot svc-foot">
            <p className="page-lead dim" data-reveal>{x.intro}</p>
            <div className="hero-ctas" data-reveal>
              <CtaAction action={{ type: "access", kicker: x.name, title: "Ask about this store", topic: `Ready-made store: ${x.name}`, done: "We will reply with the next step for your store." }}>Ask about this store</CtaAction>
              <CtaButton href="/#pricing" tone="white">See pricing</CtaButton>
            </div>
          </div>
          <div className="door is-open ind-shop" data-reveal><ShopStage t={t} /></div>
          <p className="dim ind-note">A working sample. Tap the filters and add something to the cart. The brand, products and prices are made up.</p>
        </section>

        <section className="section wrap idemo" data-card>
          <div className="id-copy">
            <h2 className="title">{x.demo.title} <span>{x.demo.rest}</span></h2>
            <p>{x.demo.text}</p>
          </div>
          <IndustryDemo id={x.id} />
        </section>

        <section className="deliver dark">
          <Seam dark="bottom" />
          <div className="wrap deliver-grid">
            <div className="deliver-side">
              <p className="kicker">What it does</p>
              <h2 className="title" data-split>The details <span className="dim">that matter in your trade.</span></h2>
              <p className="head-text dim" data-reveal>Your written quote lists exactly which of these are in your store.</p>
            </div>
            <ul className="deliver-list">
              {x.needs.map((n) => (
                <li key={n.t} className="deliver-row ind-row" data-card><div><h3>{n.t}</h3><p className="dim">{n.d}</p></div></li>
              ))}
            </ul>
          </div>
        </section>
        <div className="seam-wrap"><Seam dark="top" /></div>

        <section className="section wrap ind-cost">
          <h2 className="title ind-plans-title" data-split>What it costs. <span className="dim">Starting prices.</span></h2>
          <div className="about-offers ind-prices">
            {pricing.filter((p) => p.from).map((p) => (
              <Link key={p.id} href="/#pricing" className="next-svc" data-card>
                <span className="next-label">{p.name}, {p.id === "launchpad" ? "web store" : "web store and apps"}</span>
                <span className="next-name"><small>from</small> <StartPrice from={p.from!} /></span>
                <span className="svc-go" aria-hidden="true"><Arrow /></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="section wrap faq">
          <div className="faq-side">
            <p className="kicker">FAQ</p>
            <h2 className="title" data-split>Good questions. <span className="dim">Short answers.</span></h2>
          </div>
          <FaqGroups groups={[{ group: x.name, items: x.faqs }]} />
        </section>

        <section className="section wrap">
          <Link href={`/industries/${next.slug}`} className="next-svc" data-card>
            <span className="next-label">Next industry</span>
            <span className="next-name ind-next">{next.name}</span>
            <span className="svc-go" aria-hidden="true"><Arrow /></span>
          </Link>
        </section>
      </main>
      <Motion />
    </>
  );
}
