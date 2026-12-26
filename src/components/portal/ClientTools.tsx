"use client";

import { useEffect, useState, useTransition } from "react";
import { answer, leave, reply, type Sent } from "@/app/portal/actions";

function useSend() {
  const [busy, go] = useTransition(), [error, setError] = useState("");
  const send = (job: () => Promise<Sent>, after: () => void) => go(async () => {
    setError("");
    try { const r = await job(); if (r.ok) after(); else setError(r.error); }
    catch (e) { if (String((e as { digest?: string })?.digest).startsWith("NEXT_")) throw e; setError("That did not work. Check your connection and try again."); }
  });
  return { busy, error, send };
}

export function Reply({ project, off }: { project: string; off: boolean }) {
  const [text, setText] = useState(""), [done, setDone] = useState(false), { busy, error, send } = useSend();
  return (
    <form className="pt-form" onSubmit={(e) => { e.preventDefault(); if (!off) send(() => reply(project, text), () => { setText(""); setDone(true); }); }}>
      <label htmlFor="reply" className="sr-only">Your message</label>
      <textarea id="reply" rows={3} required maxLength={5000} value={text} placeholder="Write us a message" onChange={(e) => { setText(e.target.value); setDone(false); }} />
      <div className="st-actions"><button className="st-btn is-main" disabled={busy || !text.trim()}>{busy ? "Sending…" : "Send"}</button><span role="status">{done && "Sent. We will answer here."}</span></div>
      <p className="field-error" role="alert">{error}</p>
    </form>
  );
}

export function Answer({ project, step, title, off }: { project: string; step: string; title: string; off: boolean }) {
  const [mode, setMode] = useState<"" | "approved" | "changes">(""), [text, setText] = useState(""), { busy, error, send } = useSend();
  if (!mode) return <div className="st-actions"><button type="button" className="st-btn" onClick={() => setMode("approved")}>Approve</button><button type="button" className="st-btn is-line" onClick={() => setMode("changes")}>Ask for changes</button></div>;
  const yes = mode === "approved";
  return (
    <form className="pt-form" onSubmit={(e) => { e.preventDefault(); if (!off) send(() => answer(project, step, mode, text), () => setMode("")); }}>
      <label htmlFor={`a-${step}`}>{yes ? `You approve "${title}". Add a note if you like.` : "What should we change?"}</label>
      <textarea id={`a-${step}`} rows={3} required={!yes} autoFocus maxLength={5000} value={text} onChange={(e) => setText(e.target.value)} />
      <div className="st-actions"><button className="st-btn" disabled={busy || (!yes && !text.trim())}>{busy ? "Sending…" : yes ? "Yes, approve" : "Send"}</button><button type="button" className="st-btn is-line" onClick={() => setMode("")}>Back</button></div>
      <p role="alert">{error}</p>
    </form>
  );
}

export function SignOut({ email }: { email: string }) {
  // After signing out, the Back button must not bring private pages back from memory.
  useEffect(() => {
    const shown = (e: PageTransitionEvent) => { if (e.persisted) location.reload(); };
    addEventListener("pageshow", shown);
    return () => removeEventListener("pageshow", shown);
  }, []);
  return <form action={leave} className="st-out"><span className="dim">{email}</span><button className="st-link">Sign out</button></form>;
}
