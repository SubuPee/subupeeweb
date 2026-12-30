"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { issueDocument, removeDraft, saveDocument } from "@/app/studio/actions";
import { currencies } from "@/data/siteData";
import { gstinOk, missing, RATES, STATES, totals, type DocData, type Item, type Kind, type Settings } from "@/lib/studio/gst";
import Sure from "./Sure";
import Totals from "./Totals";

/** Turns typed text such as "1,499.50" into whole hundredths. Null when it is not a number. */
const read = (s: string, scale = 100) => { const v = s.replace(/[,\s]/g, ""); return v === "" ? 0 : /^\d+(\.\d+)?$|^\.\d+$/.test(v) ? Math.round(Number(v) * scale) : null; };
const show = (n: number, scale = 100) => (n ? String(n / scale) : "");

/** Keeps what was typed while the document holds the number, so "12." does not turn into "12" mid-way. */
function Num({ label, value, scale = 100, onChange, ...rest }: { label: string; value: number; scale?: number; onChange: (n: number) => void; placeholder?: string }) {
  const [text, setText] = useState(show(value, scale)), bad = read(text, scale) === null;
  return <label className="field"><span>{label}</span><input inputMode="decimal" value={text} aria-invalid={bad || undefined} onChange={(e) => { setText(e.target.value); onChange(read(e.target.value, scale) ?? -1); }} {...rest} /></label>;
}
let last = 0;

export default function DocumentEditor({ id, kind, saved, settings }: { id: string; kind: Kind; saved: DocData; settings: Settings }) {
  const [d, setD] = useState(saved), [keys, setKeys] = useState(() => saved.items.map(() => ++last));
  const [stored, setStored] = useState(JSON.stringify(saved)), [errors, setErrors] = useState<string[]>([]), [busy, go] = useTransition();
  const now = JSON.stringify(d), dirty = now !== stored, pdf = useRef<HTMLAnchorElement>(null);
  const set = (x: Partial<DocData>) => setD((v) => ({ ...v, ...x })), client = (x: Partial<DocData["client"]>) => setD((v) => ({ ...v, client: { ...v.client, ...x } }));
  const item = (i: number, x: Partial<Item>) => setD((v) => ({ ...v, items: v.items.map((y, j) => (j === i ? { ...y, ...x } : y)) }));
  // A mistyped number is held as -1 and counts as zero here; the server refuses to save it.
  const t = useMemo(() => totals({ ...d, items: d.items.map((x) => ({ ...x, qty: Math.max(0, x.qty), rate: Math.max(0, x.rate) })), discount: Math.min(10_000, Math.max(0, d.discount)) }, settings.state), [d, settings.state]);
  const left = missing(kind, d, settings), typo = d.items.some((x) => x.qty < 0 || x.rate < 0) || d.discount < 0 || d.fx < 0;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function save(): Promise<boolean> {
    if (typo) { setErrors(["Some amounts are not numbers. They are marked in red."]); return false; }
    const r = await saveDocument(id, d).catch(() => ({ ok: false as const, errors: ["Not saved. Check your connection and try again."] }));
    setErrors(r.ok ? [] : r.errors);
    if (r.ok) setStored(now);
    return r.ok;
  }
  // Just before an idle sign-out: keep what was typed.
  useEffect(() => {
    if (!dirty) return;
    const keep = () => { save(); };
    addEventListener("studio-leaving", keep);
    return () => removeEventListener("studio-leaving", keep);
  });
  const finish = () => go(async () => { if (!(await save())) return; const r = await issueDocument(id).catch(() => ({ ok: false as const, errors: ["That did not work. Reload the page to see whether it got its number."] })); if (!r.ok) setErrors(r.errors); });
  const abroad = !d.client.india;

  return (
    <>
      <div className="st-head"><h1 className="st-title">New {kind}</h1><span className="dim">{dirty ? "Not saved yet" : "Saved"}</span></div>
      <div className="st-cols">
        <div className="st-stack">
          <fieldset className="st-tile"><legend>Client</legend>
            <div className="st-two">
              <label className="field"><span>Name or company</span><input value={d.client.name} maxLength={160} onChange={(e) => client({ name: e.target.value })} /></label>
              <label className="field"><span>Email</span><input type="email" value={d.client.email} maxLength={200} onChange={(e) => client({ email: e.target.value })} /></label>
            </div>
            <label className="field"><span>Address</span><textarea rows={3} maxLength={400} value={d.client.address} onChange={(e) => client({ address: e.target.value })} /></label>
            <div className="st-pick" role="group" aria-label="Where is the client?">
              <button type="button" aria-pressed={!abroad} onClick={() => client({ india: true, country: "" })}>In India</button>
              <button type="button" aria-pressed={abroad} onClick={() => client({ india: false, state: "", gstin: "" })}>Outside India</button>
            </div>
            {abroad ? (
              <div className="st-two">
                <label className="field"><span>Country</span><input value={d.client.country} maxLength={60} onChange={(e) => client({ country: e.target.value })} /></label>
                <label className="field"><span>GST on exports</span><select value={d.exportTax} onChange={(e) => set({ exportTax: e.target.value as DocData["exportTax"] })}><option value="lut">No tax, under a LUT</option><option value="igst">Charge IGST</option></select></label>
              </div>
            ) : (
              <div className="st-two">
                <label className="field"><span>State</span><select value={d.client.state} onChange={(e) => client({ state: e.target.value })}><option value="">Choose a state</option>{Object.entries(STATES).sort((a, b) => a[1].localeCompare(b[1])).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
                <label className="field"><span>Client’s GSTIN <small>(if registered)</small></span><input value={d.client.gstin} maxLength={15} aria-invalid={(d.client.gstin && !gstinOk(d.client.gstin)) || undefined} onChange={(e) => { const v = e.target.value.toUpperCase().replace(/\s/g, ""); client({ gstin: v, ...(gstinOk(v) && { state: v.slice(0, 2) }) }); }} /></label>
              </div>
            )}
          </fieldset>

          <fieldset className="st-tile"><legend>What it is for</legend>
            {d.items.map((x, i) => (
              <div key={keys[i]} className="st-item">
                <label className="field"><span>Description</span><textarea rows={2} maxLength={500} value={x.text} onChange={(e) => item(i, { text: e.target.value })} /></label>
                <div className="st-four">
                  <Num label="Quantity" value={x.qty} onChange={(qty) => item(i, { qty })} />
                  <Num label={`Price each, ${d.currency}`} value={x.rate} placeholder="0.00" onChange={(rate) => item(i, { rate })} />
                  <label className="field"><span>SAC code</span><input inputMode="numeric" maxLength={8} value={x.sac} onChange={(e) => item(i, { sac: e.target.value.replace(/\D/g, "") })} /></label>
                  <label className="field"><span>GST</span><select value={x.gst} disabled={t.mode === "lut"} onChange={(e) => item(i, { gst: Number(e.target.value) })}>{RATES.map((r) => <option key={r} value={r}>{r}%</option>)}</select></label>
                </div>
                {d.items.length > 1 && <button type="button" className="st-link" onClick={() => { set({ items: d.items.filter((_, j) => j !== i) }); setKeys(keys.filter((_, j) => j !== i)); }}>Remove this line</button>}
              </div>
            ))}
            <button type="button" className="st-btn" disabled={d.items.length >= 40} onClick={() => { set({ items: [...d.items, { text: "", sac: settings.sac, qty: 100, rate: 0, gst: settings.gst }] }); setKeys([...keys, ++last]); }}>Add a line</button>
          </fieldset>

          <fieldset className="st-tile"><legend>Money and terms</legend>
            <div className="st-four">
              <label className="field"><span>Currency</span><select value={d.currency} onChange={(e) => set({ currency: e.target.value as DocData["currency"] })}>{currencies.map((c) => <option key={c.code}>{c.code}</option>)}</select></label>
              <Num label="Discount, %" value={d.discount} placeholder="0" onChange={(discount) => set({ discount })} />
              <label className="field"><span>{kind === "quote" ? "Valid for, days" : "Pay within, days"}</span><input type="number" min={0} max={365} value={d.days} onChange={(e) => set({ days: Math.min(365, Math.max(0, Math.floor(Number(e.target.value)) || 0)) })} /></label>
              {d.currency !== "INR" && <Num label={`Rupees for 1 ${d.currency}`} scale={10_000} value={d.fx} placeholder="Rate that day" onChange={(fx) => set({ fx })} />}
            </div>
            <label className="field"><span>{kind === "quote" ? "Terms" : "Notes"}</span><textarea rows={4} maxLength={1500} value={d.notes} onChange={(e) => set({ notes: e.target.value })} /></label>
            <label className="field"><span>Reference <small>(optional)</small></span><input maxLength={200} value={d.ref} placeholder="Purchase order or quote number" onChange={(e) => set({ ref: e.target.value })} /></label>
          </fieldset>
        </div>

        <div className="st-side is-sticky">
          <div className="st-tile"><Totals t={t} data={d} home={settings.state} /></div>
          <div className="st-actions">
            <button type="button" className="st-btn" disabled={busy || !dirty} onClick={() => go(async () => { await save(); })}>{busy ? "One moment…" : "Save draft"}</button>
            <button type="button" className="st-btn" disabled={busy} onClick={() => { const w = window.open("", "_blank"); go(async () => { if (!dirty || await save()) { if (w) w.location.href = pdf.current!.href; } else w?.close(); }); }}>See the PDF</button>
            <a ref={pdf} href={`/studio/documents/${id}/pdf`} hidden>PDF</a>
          </div>
          <div className={left.length ? "st-tile st-todo" : "st-tile"}><h2>Email to client</h2>
            {left.length ? (
              <><p>You can send this {kind} once it has a number. First fill in:</p><ul>{left.map((x) => <li key={x}>{x}</li>)}</ul>{left.some((x) => x.includes("in Settings")) && <a className="st-link" href="/studio/settings">Open Settings</a>}</>
            ) : (
              <><p className="dim">Give it a number, and the send button shows up here. It gets the next number and today’s date, and cannot be changed after that.</p><Sure main label="Give it a number" ask="Lock it now?" disabled={busy} onYes={finish} /></>
            )}
          </div>
          {errors.length > 0 && <ul className="field-error st-errors" role="alert">{errors.map((x) => <li key={x}>{x}</li>)}</ul>}
          <Sure label="Delete draft" ask="Delete for good?" disabled={busy} onYes={() => { setStored(now); go(() => removeDraft(id, kind)); }} />
        </div>
      </div>
    </>
  );
}
