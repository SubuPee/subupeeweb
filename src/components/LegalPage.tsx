import Link from "next/link";
import { legalUpdated, type LegalPage as Page } from "@/data/legal";
import Motion from "./Motion";

/** Privacy Policy and Terms: a heading and numbered plain-text sections. */
export default function LegalPage({ page }: { page: Page }) {
  const name = page.title.replace(".", "");
  return (
    <>
      <main id="top" className="page">
        <section className="page-hero wrap">
          <nav className="crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">{name}</span></nav>
          <h1 className="page-title">{page.title} <span className="dim">{page.rest}</span></h1>
          <div className="page-hero-foot"><p className="page-lead dim">{page.intro}</p><p className="dim">Last updated {legalUpdated}</p></div>
        </section>
        <div className="section wrap legal">
          {page.sections.map((s, i) => (
            <section key={s.title}>
              <h2><span>{String(i + 1).padStart(2, "0")}</span> {s.title}</h2>
              <div>
                {s.text?.map((t) => <p key={t}>{t}</p>)}
                {s.list && <ul>{s.list.map((t) => <li key={t}>{t}</li>)}</ul>}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Motion />
    </>
  );
}
