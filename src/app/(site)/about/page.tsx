import type { Metadata } from "next";
import Link from "next/link";
import CtaAction from "@/components/CtaAction";
import DotField from "@/components/DotField";
import Motion from "@/components/Motion";
import Seam from "@/components/Seam";
import { Arrow, CtaButton } from "@/components/ui";
import { about } from "@/data/siteData";

export const metadata: Metadata = { title: "About Us", description: about.description, alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <>
      <main id="top" className="page">
        <section className="page-hero wrap">
          <nav className="crumbs" aria-label="Breadcrumb" data-reveal>
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">About Us</span>
          </nav>
          <div className="svc-hero-grid">
            <div>
              <p className="kicker">About us</p>
              <h1 className="page-title" data-split>{about.title} <span className="dim">{about.rest}</span></h1>
              <p className="page-lead dim" data-reveal>{about.intro}</p>
              <div className="hero-ctas" data-reveal>
                <CtaButton href="/#onboard">Start a project</CtaButton>
                <CtaAction action={{ type: "booking" }} tone="white">Book a 15-Min Discovery Call</CtaAction>
              </div>
            </div>
            <div className="svc-hero-art about-art" aria-hidden="true">
              <DotField shape="mark" className="about-mark" mode="fluid" live fit="contain" step={8} radius={2.4} introDelay={0.2} />
            </div>
          </div>
          <dl className="about-facts" data-grid>
            {about.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
          </dl>
        </section>

        <section className="section wrap about-story">
          <h2 className="title" data-split>Why we exist. <span className="dim">In plain words.</span></h2>
          <div>{about.story.map((p) => <p key={p} data-reveal>{p}</p>)}</div>
        </section>

        <section className="deliver dark">
          <Seam dark="bottom" />
          <div className="wrap deliver-grid">
            <div className="deliver-side">
              <p className="kicker">How we work</p>
              <h2 className="title" data-split>Four promises. <span className="dim">On every project.</span></h2>
            </div>
            <ol className="deliver-list">
              {about.principles.map((x, i) => (
                <li key={x.title} className="deliver-row" data-card>
                  <span className="deliver-num">{String(i + 1).padStart(2, "0")}</span>
                  <div><h3>{x.title}</h3><p className="dim">{x.text}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <div className="seam-wrap"><Seam dark="top" /></div>

        <section className="section wrap">
          <div className="head">
            <p className="kicker">What we do</p>
            <h2 className="title" data-split>Two ways <span className="dim">to work with us.</span></h2>
          </div>
          <div className="about-offers">
            {about.offers.map((o) => (
              <Link key={o.title} href={o.href} className="next-svc" data-card>
                <span className="next-name">{o.title}</span>
                <p>{o.text}</p>
                <span className="svc-go" aria-hidden="true"><Arrow /></span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Motion />
    </>
  );
}
