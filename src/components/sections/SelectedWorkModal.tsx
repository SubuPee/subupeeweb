"use client";

import Image from "next/image";
import type { Project } from "@/data/siteData";
import CtaAction from "../CtaAction";
import Dialog from "../Dialog";
import { CtaButton } from "../ui";

/**
 * Case study drawer: live demo, problem, architecture, outcome, features and stack.
 * With a liveUrl the demo button opens the site; a store without one offers a demo request instead.
 */
export default function SelectedWorkModal({ project: p, onClose }: { project: Project | null; onClose: () => void }) {
  const shots = p ? (p.screenshots.length ? p.screenshots : [{ src: p.image, alt: p.alt }]) : [];
  const reference = p ? `${p.name} (${p.kind})` : "";
  return (
    <Dialog open={!!p} onClose={onClose} label={p ? `${p.name} case study` : "Case study"} side>
      {p && (
        <article className="case">
          <p className="kicker">{p.kind}</p>
          <h2 className="dialog-title">{p.name}</h2>
          {p.liveUrl
            ? <div className="case-demo"><CtaButton small href={p.liveUrl} newTab>Open Live Demo</CtaButton></div>
            : p.similar.path === "suite" && <div className="case-demo"><CtaAction small onRun={onClose} action={{ type: "prefill", prefill: { ...p.similar, reference, request: `Live demo of ${p.name}` } }}>Request Live Demo</CtaAction></div>}
          {shots.map((s) => <div key={s.src} className="case-shot"><Image src={s.src} alt={s.alt} fill sizes="(max-width: 700px) 92vw, 600px" /></div>)}
          <h3>The problem</h3><p>{p.problem}</p>
          <h3>What we built</h3><p>{p.built}</p>
          <h3>The outcome</h3>
          <dl className="case-out">{p.outcome.map((o) => <div key={o.label}><dt>{o.label}</dt><dd>{o.value}</dd></div>)}</dl>
          <h3>Core features shipped</h3>
          <ul className="case-list">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
          <h3>Tech stack</h3>
          <ul className="tags">{p.stack.map((s) => <li key={s}>{s}</li>)}</ul>
          <div className="case-end">
            <CtaAction onRun={onClose} action={{ type: "prefill", prefill: { ...p.similar, reference } }}>Build Something Similar</CtaAction>
          </div>
        </article>
      )}
    </Dialog>
  );
}
