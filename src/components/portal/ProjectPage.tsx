import { finishFile, removeFile, startFile } from "@/app/portal/actions";
import type { ProjectView, SharedDoc } from "@/lib/portal/projects";
import { amount, niceDate, today } from "@/lib/studio/gst";
import { STEP_STATUSES } from "@/lib/studio/labels";
import { filesOn } from "@/lib/studio/storage";
import { Answer, Reply } from "./ClientTools";
import Files from "./Files";
import Posts from "./Posts";

function state(d: SharedDoc) {
  if (d.status === "sent") return d.due_on < today() ? (d.kind === "invoice" ? "Overdue" : "Expired") : d.kind === "invoice" ? `Pay by ${niceDate(d.due_on)}` : `Valid until ${niceDate(d.due_on)}`;
  return { draft: "", accepted: "Accepted", declined: "Declined", paid: "Paid", cancelled: "Cancelled" }[d.status];
}

/** A client's project. `preview` is the studio's "See as client": the same page with buttons that do nothing. */
export default function ProjectPage({ view: v, preview = false }: { view: ProjectView; preview?: boolean }) {
  const review = v.steps.filter((s) => s.status === "review"), now = v.steps.find((s) => s.status === "active"), finished = v.steps.length > 0 && v.steps.every((s) => s.status === "done");
  const next = v.steps.find((s) => s.status === "waiting"), done = v.steps.filter((s) => s.status === "done").length;
  return (
    <>
      <header className="pt-top"><h1 className="st-title">{v.name} {v.client && v.client !== v.name && <span className="dim">{v.client}</span>}</h1>{v.target && !finished && <p className="dim">Target date: {niceDate(v.target)}</p>}</header>
      {!v.open && <p className="st-tile">This project is closed. You can still read everything here.</p>}
      <div className="st-cols">
        <div className="st-stack">
          {review.map((s) => (
            <section key={s.id} className="pt-now"><h2>{s.title} <span>is ready for you to check.</span></h2>{s.detail && <p>{s.detail}</p>}{v.open && <Answer project={v.id} step={s.id} title={s.title} off={preview} />}</section>
          ))}
          {!review.length && (now || finished) && <section className="pt-now"><h2>{finished ? <>All done. <span>Every step is finished.</span></> : <>{now!.title} <span>is in progress.</span></>}</h2>{!finished && now!.detail && <p>{now!.detail}</p>}{next && <p>Next: {next.title}</p>}</section>}
          <section className="st-tile"><h2>Updates and messages</h2>{v.open && <Reply project={v.id} off={preview} />}<Posts posts={v.posts} side="client" /></section>
        </div>
        <div className="st-side">
          {v.steps.length > 0 && (
            <section className="st-tile"><h2>Steps <span className="dim">{done} of {v.steps.length} done</span></h2>
              <ol className="pt-steps">{v.steps.map((s) => <li key={s.id} className={`is-${s.status}`}><b>{s.title}</b><span>{STEP_STATUSES[s.status]}</span></li>)}</ol>
            </section>
          )}
          {(filesOn || v.files.length > 0) && <section className="st-tile"><h2>Files</h2><Files project={v.id} files={v.files} side={preview ? "studio" : "portal"} actions={v.open && filesOn && !preview ? { start: startFile, finish: finishFile, remove: removeFile } : undefined} off={preview && v.open ? "Your client can send files here." : undefined} /></section>}
          <section className="st-tile"><h2>Quotes and invoices</h2>
            {v.docs.length ? <ul className="pt-docs">{v.docs.map((d) => (
              <li key={d.id}><a href={preview ? `/studio/documents/${d.id}/pdf` : `/portal/projects/${v.id}/documents/${d.id}/pdf`} target="_blank"><b>{d.kind === "quote" ? "Quote" : "Invoice"} {d.number}</b><span>{amount(d.total, d.currency)}</span><small>{state(d)}</small></a></li>
            ))}</ul> : <p className="dim">Your quotes and invoices will be here.</p>}
          </section>
        </div>
      </div>
    </>
  );
}
