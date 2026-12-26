import type { Metadata } from "next";
import Link from "next/link";
import CareersForm from "@/components/CareersForm";
import Motion from "@/components/Motion";
import Seam from "@/components/Seam";
import { careers } from "@/data/siteData";

export const metadata: Metadata = { title: "Careers", description: careers.description, alternates: { canonical: "/careers" } };

export default function CareersPage() {
  return (
    <>
      <main id="top" className="page">
        <section className="page-hero wrap">
          <nav className="crumbs" aria-label="Breadcrumb" data-reveal>
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Careers</span>
          </nav>
          <p className="kicker">Careers</p>
          <h1 className="page-title" data-split>{careers.title} <span className="dim">{careers.rest}</span></h1>
          <p className="page-lead dim car-lead" data-reveal>{careers.intro}</p>
          <CareersForm />
        </section>
        <section className="deliver dark">
          <Seam dark="bottom" />
          <div className="wrap deliver-grid">
            <div className="deliver-side"><h2 className="title" data-split>How we work. <span className="dim">So you know.</span></h2></div>
            <ul className="deliver-list">
              {careers.work.map((x) => <li key={x.title} className="deliver-row ind-row" data-card><div><h3>{x.title}</h3><p className="dim">{x.text}</p></div></li>)}
            </ul>
          </div>
        </section>
        <div className="seam-wrap ind-end"><Seam dark="top" /></div>
      </main>
      <Motion />
    </>
  );
}
