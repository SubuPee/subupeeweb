"use client";

import { useState, useTransition } from "react";
import { sendDocument } from "@/app/studio/actions";
import Sure from "./Sure";

/** Emails the PDF to the client. Asks once more, because an email cannot be taken back. */
export default function SendDocument({ id, kind, email, sent }: { id: string; kind: string; email: string; sent: string }) {
  const [busy, go] = useTransition(), [to, setTo] = useState(email), [text, setText] = useState(""), [note, setNote] = useState<{ ok: boolean; note: string } | null>(null);
  const send = () => go(async () => {
    setNote(null);
    try { const r = await sendDocument(id, to, text); setNote(r); if (r.ok) setText(""); }
    catch { setNote({ ok: false, note: "We could not tell if the email went out. Check your Sent folder before you try again." }); }
  });
  return (
    <div className="st-tile"><h2>Email to client</h2>
      <label className="field"><span>Client&rsquo;s email</span><input type="email" maxLength={200} value={to} disabled={busy} onChange={(e) => setTo(e.target.value)} /></label>
      <label className="field"><span>Message <small>(optional)</small></span><textarea rows={3} maxLength={3000} value={text} disabled={busy} onChange={(e) => setText(e.target.value)} placeholder={`Hello, please find your ${kind} attached as a PDF.`} /></label>
      <div className="st-actions"><Sure key={to} label={busy ? "Sending…" : sent ? "Send again" : `Send the ${kind}`} ask={`Email ${to.trim()}?`} yes="Send" main disabled={busy || !to.trim()} onYes={send} /></div>
      <p className={note && !note.ok ? "field-error" : "dim"} role="status">{note ? note.note : sent || "The PDF is attached. Nothing is sent until you press Send."}</p>
    </div>
  );
}
