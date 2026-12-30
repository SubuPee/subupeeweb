"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectFile } from "@/lib/portal/projects";
import { ACCEPT, ALLOWED, niceSize, refusal } from "@/lib/studio/fileTypes";

type Answer = { ok: true } | { ok: false; error: string };
export type FileActions = {
  start: (project: string, name: string, size: number) => Promise<{ ok: true; id: string; link: string } | { ok: false; error: string }>;
  finish: (project: string, id: string) => Promise<Answer>;
  remove: (project: string, id: string) => Promise<unknown>;
};
const when = (d: Date) => new Date(d).toLocaleDateString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });

/** The file goes straight from the browser to private storage. fetch() cannot show progress, so this uses XHR. */
function put(link: string, file: File, signal: AbortSignal, progress: (percent: number) => void) {
  return new Promise<void>((done, fail) => {
    const x = new XMLHttpRequest();
    x.open("PUT", link);
    // In the studio, a long upload counts as use, so it is not cut off by the idle sign-out.
    x.upload.onprogress = (e) => { dispatchEvent(new Event("studio-busy")); if (e.lengthComputable) progress(Math.round((e.loaded / e.total) * 100)); };
    x.onload = () => (x.status >= 200 && x.status < 300 ? done() : fail(new Error("refused")));
    x.onerror = () => fail(new Error("network"));
    x.onabort = () => fail(new DOMException("stopped", "AbortError"));
    signal.addEventListener("abort", () => x.abort());
    x.send(file.slice(0, file.size, "application/octet-stream"));
  });
}

/** `actions` is left out when nothing can be sent: a closed project, storage switched off, or "See as client". */
export default function Files({ project, files, side, actions, off, onSent }: { project: string; files: ProjectFile[]; side: "studio" | "portal"; actions?: FileActions; off?: string; onSent?: (ids: string[]) => void }) {
  const [now, setNow] = useState<{ text: string; percent: number } | null>(null), [errors, setErrors] = useState<string[]>([]), [sure, setSure] = useState(""), [busy, setBusy] = useState(false);
  const stop = useRef<AbortController>(null), input = useRef<HTMLInputElement>(null);
  useEffect(() => () => stop.current?.abort(), []);
  useEffect(() => {
    if (!now) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [now]);

  async function send(list: File[]) {
    if (!actions || now) return;
    const bad: string[] = [], sent: string[] = [], control = (stop.current = new AbortController());
    for (const [i, file] of list.entries()) {
      if (control.signal.aborted) break;
      const text = `${list.length > 1 ? `${i + 1} of ${list.length}: ` : ""}${file.name}`, no = refusal(file.name, file.size);
      if (no) { bad.push(no); continue; }
      setNow({ text, percent: 0 });
      let id = "";
      try {
        const s = await actions.start(project, file.name, file.size);
        if (!s.ok) { bad.push(s.error); continue; }
        id = s.id;
        await put(s.link, file, control.signal, (percent) => setNow({ text, percent }));
        const f = await actions.finish(project, id);
        if (f.ok) sent.push(id); else bad.push(f.error);
      } catch (e) {
        if (id) actions.remove(project, id).catch(() => {});
        bad.push((e as Error).name === "AbortError" ? `"${file.name}" was stopped.` : `"${file.name}" did not go through. Check your connection and try again.`);
      }
    }
    setNow(null); setErrors(bad);
    if (input.current) input.current.value = "";
    if (sent.length) onSent?.(sent);
  }
  async function remove(id: string) {
    setBusy(true); setErrors([]);
    try { await actions!.remove(project, id); } catch { setErrors(["That did not work. Check your connection and try again."]); }
    setSure(""); setBusy(false);
  }

  return (
    <div className="pt-files">
      {files.length ? <ul>{files.map((f) => (
        <li key={f.id}>
          <a href={`/${side}/projects/${project}/files/${f.id}`} download><b>{f.name}</b><span>{niceSize(f.size)}</span><small>{f.from_client ? f.sender : "Subupee"}, {when(f.created_at)}</small></a>
          {actions && (side === "studio" || f.mine) && (sure === f.id
            ? <span className="st-actions" role="group" aria-label={`Remove ${f.name}?`}><button type="button" className="st-link" disabled={busy} onClick={() => remove(f.id)}>Yes, remove</button><button type="button" className="st-link" onClick={() => setSure("")}>Keep</button></span>
            : <button type="button" className="st-link" aria-label={`Remove ${f.name}`} onClick={() => setSure(f.id)}>Remove</button>)}
        </li>
      ))}</ul> : <p className="dim">No files yet.</p>}
      {actions && (now ? (
        <div className="pt-up" role="status"><p>{now.percent < 100 ? `Sending ${now.text}` : `Checking ${now.text}`}</p><progress max={100} value={now.percent} aria-label="Sent so far" /><button type="button" className="st-link" onClick={() => stop.current?.abort()}>Stop</button></div>
      ) : (
        <label className="st-btn pt-pick">Send files<input ref={input} type="file" multiple accept={ACCEPT} onChange={(e) => { setErrors([]); send([...(e.target.files ?? [])]); }} /></label>
      ))}
      {actions && <p className="dim">You can send {ALLOWED}.</p>}
      {off && <p className="dim">{off}</p>}
      <div role="alert">{errors.map((e, i) => <p key={i} className="field-error">{e}</p>)}</div>
    </div>
  );
}
