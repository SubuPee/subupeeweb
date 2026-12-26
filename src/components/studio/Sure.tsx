"use client";

import { useState } from "react";

/** A button that asks once more before it does something that cannot be undone. */
export default function Sure({ label, ask, yes = "Yes", main, disabled, onYes }: { label: string; ask: string; yes?: string; main?: boolean; disabled?: boolean; onYes: () => void }) {
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" className={main ? "st-btn is-main" : "st-btn is-red"} disabled={disabled} onClick={() => setOpen(true)}>{label}</button>;
  return <span className="st-sure" role="group" aria-label={ask}><span>{ask}</span><button type="button" className="st-btn is-main" autoFocus disabled={disabled} onClick={() => { setOpen(false); onYes(); }}>{yes}</button><button type="button" className="st-btn" onClick={() => setOpen(false)}>No</button></span>;
}
