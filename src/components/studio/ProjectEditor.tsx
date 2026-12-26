"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import * as act from "@/app/studio/projectActions";
import type { ProjectView } from "@/lib/portal/projects";
import { amount, niceDate } from "@/lib/studio/gst";
import { STEP_STATUSES, type StepStatus } from "@/lib/studio/labels";
import type { Person, Project } from "@/lib/studio/projects";
import Files from "../portal/Files";
import Posts from "../portal/Posts";
import Sure from "./Sure";

type Free = { id: string; kind: string; number: string; name: string; mine: boolean; email: string };
type Draft = { key: string; id: string | null; title: string; detail: string };
let last = 0;

export default function ProjectEditor({ project, people, view, free, storage }: { project: Project; people: Person[]; view: ProjectView; free: Free[]; storage: boolean }) {
  const id = project.id, [busy, go] = useTransition(), [note, setNote] = useState<{ at: string; text: string; ok: boolean } | null>(null);
  const [info, setInfo] = useState({ name: project.name, client: project.client, target: project.target ?? "", note: project.note });
  const [draft, setDraft] = useState<Draft[] | null>(null), [text, setText] = useState(""), [mail, setMail] = useState(false);
  const [person, setPerson] = useState({ email: people.length ? "" : free.find((d) => d.mine)?.email ?? "", name: "" }), [doc, setDoc] = useState(""), [docMail, setDocMail] = useState(false), [fileMail, setFileMail] = useState(false);
  // Only a real visit counts as "read", not the browser loading the page ahead.
  useEffect(() => { if (project.unseen) act.seen(id).catch(() => {}); }, [id, project.unseen]);

  /** Runs an action and shows its answer beside the button that started it. */
  const run = (at: string, job: () => Promise<act.Done | void>, after?: () => void) => go(async () => {
    setNote(null);
    try { const r = await job(); if (!r || r.ok) after?.(); if (r?.note) setNote({ at, text: r.note, ok: r.ok }); }
    catch (e) { if (String((e as { digest?: string })?.digest).startsWith("NEXT_")) throw e; setNote({ at, text: "That did not work. Check your connection and try again.", ok: false }); }
  });
  const said = (at: string) => <p className={note?.at === at && !note.ok ? "field-error" : "dim"} role="status">{note?.at === at && note.text}</p>;
  const move = (i: number, by: number) => setDraft((d) => { const x = [...d!]; [x[i], x[i + by]] = [x[i + by], x[i]]; return x; });
  const edit = (i: number, v: Partial<Draft>) => setDraft((d) => d!.map((s, j) => (j === i ? { ...s, ...v } : s)));

  return (
    <>
      <div className="st-head"><h1 className="st-title">{project.name}</h1><Link className="st-btn" href={`/studio/projects/${id}/client`}>See as client</Link></div>
      <div className="st-cols">
        <div className="st-stack">
          <section className="st-tile"><h2>Steps</h2>
            {draft ? (
              <>
                {draft.map((s, i) => (
                  <div key={s.key} className="st-item">
                    <label className="field"><span>Step {i + 1}</span><input value={s.title} maxLength={120} onChange={(e) => edit(i, { title: e.target.value })} /></label>
                    <label className="field"><span>What the client reads <small>(optional)</small></span><textarea rows={2} maxLength={1000} value={s.detail} onChange={(e) => edit(i, { detail: e.target.value })} /></label>
                    <div className="st-actions"><button type="button" className="st-link" disabled={!i} onClick={() => move(i, -1)}>Move up</button><button type="button" className="st-link" disabled={i === draft.length - 1} onClick={() => move(i, 1)}>Move down</button><button type="button" className="st-link" onClick={() => setDraft(draft.filter((_, j) => j !== i))}>Remove</button></div>
                  </div>
                ))}
                <div className="st-actions">
                  <button type="button" className="st-btn" disabled={draft.length >= 30} onClick={() => setDraft([...draft, { key: `n${++last}`, id: null, title: "", detail: "" }])}>Add a step</button>
                  <button type="button" className="st-btn is-main" disabled={busy} onClick={() => run("steps", () => act.saveSteps(id, draft.map(({ id: s, title, detail }) => ({ id: s, title, detail }))), () => setDraft(null))}>Save steps</button>
                  <button type="button" className="st-link" onClick={() => setDraft(null)}>Cancel</button>
                </div>
              </>
            ) : (
              <>
                {view.steps.map((s) => (
                  <div key={s.id} className="st-step"><div><b>{s.title}</b>{s.detail && <p className="dim">{s.detail}</p>}</div>
                    <label><span className="sr-only">Status of {s.title}</span><select className={`st-chip is-${s.status}`} value={s.status} disabled={busy} onChange={(e) => { const v = e.target.value as StepStatus; run("steps", () => act.setStep(id, s.id, v)); }}>{Object.entries(STEP_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                  </div>
                ))}
                <button type="button" className="st-btn" onClick={() => setDraft(view.steps.map((s) => ({ key: s.id, id: s.id, title: s.title, detail: s.detail })))}>Edit the steps</button>
              </>
            )}
            {said("steps")}
          </section>
          <section className="st-tile"><h2><label htmlFor="update">Post an update</label></h2>
            <textarea id="update" className="st-text" rows={4} maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Your client reads this." />
            <div className="st-actions"><button type="button" className="st-btn is-main" disabled={busy || !text.trim()} onClick={() => run("post", () => act.postUpdate(id, text, mail), () => { setText(""); setMail(false); })}>{busy ? "One moment…" : "Post it"}</button><label className="st-tick"><input type="checkbox" checked={mail} onChange={(e) => setMail(e.target.checked)} />Email the client</label></div>
            {said("post")}
            <Posts posts={view.posts} side="studio" onRemove={(p) => run("post", () => act.removePost(id, p))} />
          </section>
        </div>
        <div className="st-side">
          <section className="st-tile"><h2>People</h2>
            {people.length > 0 && <ul className="st-people">{people.map((p) => (
              <li key={p.email}><b>{p.name || p.email}</b>{p.name && <span className="dim">{p.email}</span>}
                <div className="st-actions"><Sure label={p.invited_at ? "Invite again" : "Email an invitation"} ask={`Email ${p.email}?`} yes="Send" plain disabled={busy} onYes={() => run("people", () => act.sendInvite(id, p.email))} /><Sure label="Remove" ask="They lose access now." yes="Remove" disabled={busy} onYes={() => run("people", () => act.removePerson(id, p.email))} /></div></li>
            ))}</ul>}
            <form className="st-stack" onSubmit={(e) => { e.preventDefault(); run("people", () => act.addPerson(id, person.email, person.name), () => setPerson({ email: "", name: "" })); }}>
              <label className="field"><span>Email</span><input type="email" required maxLength={200} value={person.email} onChange={(e) => setPerson({ ...person, email: e.target.value })} /></label>
              <label className="field"><span>Name</span><input maxLength={100} value={person.name} onChange={(e) => setPerson({ ...person, name: e.target.value })} /></label>
              <button className="st-btn" disabled={busy}>Add this person</button>
            </form>
            <p className="dim">They can sign in as soon as you add them. No email is sent until you choose to.</p>
            {said("people")}
          </section>
          <section className="st-tile"><h2>Files</h2>
            <Files project={id} files={view.files} side="studio" actions={storage ? { start: act.startFile, finish: act.finishFile, remove: act.removeFile } : undefined} off={storage ? "Files are not scanned for viruses. Open client files with care." : "File storage is not set up yet."}
              onSent={(ids) => { if (fileMail) run("files", () => act.emailFiles(id, ids), () => setFileMail(false)); }} />
            {storage && <label className="st-tick"><input type="checkbox" checked={fileMail} onChange={(e) => setFileMail(e.target.checked)} />Email the client when the files are sent</label>}
            {said("files")}
          </section>
          <section className="st-tile"><h2>Quotes and invoices</h2>
            {view.docs.length > 0 && <ul className="st-people">{view.docs.map((d) => <li key={d.id}><Link href={`/studio/documents/${d.id}`}><b>{d.number}</b></Link><span className="dim">{amount(d.total, d.currency)}</span><button type="button" className="st-link" disabled={busy} onClick={() => run("docs", () => act.unshareDocument(id, d.id))}>Stop sharing</button></li>)}</ul>}
            {free.length ? (
              <>
                <label className="field"><span>Share one</span><select value={doc} onChange={(e) => setDoc(e.target.value)}><option value="">Choose</option>{free.map((d) => <option key={d.id} value={d.id}>{d.number}, {d.name}</option>)}</select></label>
                <div className="st-actions"><button type="button" className="st-btn" disabled={busy || !doc} onClick={() => run("docs", () => act.shareDocument(id, doc, docMail), () => { setDoc(""); setDocMail(false); })}>Share</button><label className="st-tick"><input type="checkbox" checked={docMail} onChange={(e) => setDocMail(e.target.checked)} />Email the client</label></div>
              </>
            ) : <p className="dim">Quotes and invoices with a number show up here to share.</p>}
            {said("docs")}
          </section>
          <section className="st-tile"><h2>Details</h2>
            <label className="field"><span>Project name</span><input maxLength={160} value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} /></label>
            <label className="field"><span>Client</span><input maxLength={160} value={info.client} onChange={(e) => setInfo({ ...info, client: e.target.value })} /></label>
            <label className="field"><span>Target date <small>(the client sees it)</small></span><input type="date" value={info.target} onChange={(e) => setInfo({ ...info, target: e.target.value })} /></label>
            <label className="field"><span>Private notes <small>(only you)</small></span><textarea rows={3} maxLength={10000} value={info.note} onChange={(e) => setInfo({ ...info, note: e.target.value })} /></label>
            <button type="button" className="st-btn" disabled={busy} onClick={() => run("info", () => act.saveProject(id, info))}>Save details</button>
            {said("info")}
          </section>
          <div className="st-actions">
            <button type="button" className="st-btn" disabled={busy} onClick={() => run("end", () => act.openProject(id, !project.open))}>{project.open ? "Close project" : "Open it again"}</button>
            <Sure label="Delete" ask="Delete it and its files for good?" disabled={busy} onYes={() => run("end", () => act.removeProject(id))} />
          </div>
          <p className="dim">{project.open ? "When closed, the client can still read everything but not add anything." : `Closed. The client can only read.${project.gone_on ? ` It is deleted with its messages and files after ${niceDate(project.gone_on)}, unless you open it again. Quotes and invoices stay.` : ""}`}</p>
          {said("end")}
        </div>
      </div>
    </>
  );
}
