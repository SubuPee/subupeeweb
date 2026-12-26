"use client";

import { useState, useTransition } from "react";
import { newDocument, removeEnquiry, saveNote, setEnquiryStatus } from "@/app/studio/actions";
import { STATUSES, type EnquiryStatus } from "@/lib/studio/labels";
import Sure from "./Sure";

export default function EnquiryTools({ id, status, note, quotable }: { id: string; status: EnquiryStatus; note: string; quotable: boolean }) {
  const [busy, go] = useTransition();
  const [text, setText] = useState(note), [saved, setSaved] = useState(note), [failed, setFailed] = useState(false);
  const run = (job: () => Promise<unknown>) => go(async () => { setFailed(false); try { await job(); } catch (e) { if (String((e as { digest?: string })?.digest).startsWith("NEXT_")) throw e; setFailed(true); } });
  return (
    <div className="st-side">
      <div className="st-tile">
        <h2>Status</h2>
        <div className="st-pick" role="group" aria-label="Status">{(Object.keys(STATUSES) as EnquiryStatus[]).map((k) => <button key={k} type="button" aria-pressed={k === status} disabled={busy} onClick={() => run(() => setEnquiryStatus(id, k))}>{STATUSES[k]}</button>)}</div>
      </div>
      <div className="st-tile">
        <h2><label htmlFor="note">Your notes</label></h2>
        <textarea id="note" rows={6} maxLength={10000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Only you see these." />
        <button type="button" className="st-btn" disabled={busy || text === saved} onClick={() => run(async () => { await saveNote(id, text); setSaved(text); })}>{text === saved ? "Saved" : busy ? "Saving…" : "Save notes"}</button>
      </div>
      <div className="st-actions">
        {quotable && <button type="button" className="st-btn is-main" disabled={busy} onClick={() => run(() => newDocument("quote", id))}>Make a quote</button>}
        <Sure label="Delete" ask="Delete for good?" disabled={busy} onYes={() => run(() => removeEnquiry(id))} />
      </div>
      <p className="field-error" role="alert">{failed && "That did not work. Check your connection and try again."}</p>
    </div>
  );
}
