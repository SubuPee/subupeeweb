"use client";

import { useState } from "react";

/** A button that asks once more before it does something that cannot be undone. `about` tells rows of the same button apart for screen readers. */
export default function Sure({ label, about, ask, yes = "Yes", main, plain, disabled, onYes }: { label: string; about?: string; ask: string; yes?: string; main?: boolean; plain?: boolean; disabled?: boolean; onYes: () => void }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" className={main ? "st-btn is-main" : plain ? "st-btn" : "st-btn is-red"} aria-label={about && `${label} ${about}`} disabled={disabled} onClick={() => setOpen(true)}>{label}</button>;
  return <span className="st-sure" role="group" aria-label={about ? `${ask} ${about}` : ask}><span>{ask}</span><button type="button" className="st-btn is-main" autoFocus disabled={disabled} onClick={() => { setOpen(false); onYes(); }}>{yes}</button><button type="button" className="st-btn" onClick={() => setOpen(false)}>No</button></span>;
}
