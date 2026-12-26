"use client";

import { useState, useTransition } from "react";
import { leave, storeSettings } from "@/app/studio/actions";
import { docNumber, gstinOk, RATES, STATES, type Settings } from "@/lib/studio/gst";
import Sure from "./Sure";

export default function SettingsForm({ saved, next, year }: { saved: Settings; next: number; year: string }) {
  const [s, setS] = useState(saved), [n, setN] = useState(String(next)), [note, setNote] = useState<string[]>([]), [ok, setOk] = useState(false), [busy, go] = useTransition();
  const set = (x: Partial<Settings>) => { setOk(false); setS((v) => ({ ...v, ...x })); };
  const box = (k: "name" | "email" | "phone" | "lut", label: string, hint?: string) => <label className="field"><span>{label}</span><input value={s[k]} maxLength={200} onChange={(e) => set({ [k]: e.target.value })} />{hint && <small>{hint}</small>}</label>;
  const area = (k: "address" | "bank" | "quoteTerms" | "invoiceTerms", label: string, rows = 3, hint?: string) => <label className="field"><span>{label}</span><textarea rows={rows} maxLength={k === "address" ? 400 : k === "bank" ? 600 : 1500} value={s[k]} onChange={(e) => set({ [k]: e.target.value })} />{hint && <small>{hint}</small>}</label>;
  const days = (k: "dueDays" | "validDays", label: string) => <label className="field"><span>{label}</span><input type="number" min={0} max={365} value={s[k]} onChange={(e) => set({ [k]: Math.min(365, Math.max(0, Math.floor(Number(e.target.value)) || 0)) })} /></label>;
  return (
    <form className="st-stack st-narrow" onSubmit={(e) => { e.preventDefault(); go(async () => { const r = await storeSettings(s, Number(n)).catch(() => ({ ok: false as const, errors: ["Not saved. Check your connection and try again."] })); setOk(r.ok); setNote(r.ok ? [] : r.errors); }); }}>
      <p className="dim">These go on every new quote and invoice. Ones that already have a number keep the details they had.</p>
      <fieldset className="st-tile"><legend>Your business</legend>
        {box("name", "Name")}{area("address", "Address", 3, "Use the address on your GST certificate.")}
        <div className="st-two">{box("email", "Email")}{box("phone", "Phone")}</div>
      </fieldset>
      <fieldset className="st-tile"><legend>GST</legend>
        <div className="st-two">
          <label className="field"><span>GSTIN</span><input value={s.gstin} maxLength={15} aria-invalid={(s.gstin && !gstinOk(s.gstin)) || undefined} onChange={(e) => { const v = e.target.value.toUpperCase().replace(/\s/g, ""); set({ gstin: v, ...(gstinOk(v) && { state: v.slice(0, 2) }) }); }} /></label>
          <label className="field"><span>State</span><select value={s.state} onChange={(e) => set({ state: e.target.value })}>{Object.entries(STATES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className="field"><span>Usual SAC code</span><input value={s.sac} inputMode="numeric" maxLength={8} onChange={(e) => set({ sac: e.target.value.replace(/\D/g, "") })} /><small>Ask your accountant which one fits.</small></label>
          <label className="field"><span>Usual GST rate</span><select value={s.gst} onChange={(e) => set({ gst: Number(e.target.value) })}>{RATES.map((r) => <option key={r} value={r}>{r}%</option>)}</select></label>
          {box("lut", "LUT number", "Only for clients abroad without tax. It is renewed each financial year.")}
          <label className="field"><span>Next invoice number</span><input type="number" min={next} max={9999} value={n} onChange={(e) => { setOk(false); setN(e.target.value); }} /><small>The next one will be {docNumber("invoice", year, Number(n) || next)}. Raise it if you already sent invoices this year. It cannot go down.</small></label>
        </div>
      </fieldset>
      <fieldset className="st-tile"><legend>Payment and terms</legend>
        {area("bank", "How clients pay you", 4, "Bank name, account number and IFSC, or your UPI ID. Printed on invoices only.")}
        <div className="st-two">{days("dueDays", "Invoices: pay within, days")}{days("validDays", "Quotes: valid for, days")}</div>
        {area("quoteTerms", "Terms on quotes", 4)}{area("invoiceTerms", "Notes on invoices")}
      </fieldset>
      <div className="st-actions"><button className="st-btn is-main" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button>{ok && <span role="status">Saved</span>}</div>
      {note.length > 0 && <ul className="field-error st-errors" role="alert">{note.map((x) => <li key={x}>{x}</li>)}</ul>}
      <div className="st-tile"><h2>Lost a phone or laptop?</h2><p className="dim">This signs you out on every device.</p><Sure label="Sign out everywhere" ask="Sign out everywhere?" disabled={busy} onYes={() => go(() => leave(true))} /></div>
    </form>
  );
}
