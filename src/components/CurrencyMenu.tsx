"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { currencies, type Currency } from "@/data/siteData";
import { setCurrency, useCurrency } from "@/lib/currency";

/** What fits on a coin. */
const COIN: Record<Currency, string> = { USD: "$", AED: "Dh", GBP: "£", EUR: "€", INR: "₹" };

/** The currency menu in the header, on every page. Focus stays on the button; the arrow keys move the highlight. */
export default function CurrencyMenu() {
  const code = useCurrency();
  const chosen = currencies.findIndex((c) => c.code === code);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const closing = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!root.current!.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => () => clearTimeout(closing.current), []);

  const show = () => { clearTimeout(closing.current); setAt(chosen); setOpen(true); };
  const pick = (i: number) => {
    setAt(i);
    setCurrency(currencies[i].code);
    // Long enough to see the coin turn blue.
    clearTimeout(closing.current);
    closing.current = setTimeout(() => setOpen(false), 260);
  };
  const keys = (e: KeyboardEvent) => {
    const n = currencies.length;
    if (!open) { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); show(); } return; }
    const to = { ArrowDown: (at + 1) % n, ArrowUp: (at + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (to !== undefined) { e.preventDefault(); setAt(to); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(at); }
    else if (e.key === "Escape") setOpen(false);
    else if (/^[a-z]$/i.test(e.key)) { const i = currencies.findIndex((c) => c.code.startsWith(e.key.toUpperCase())); if (i >= 0) setAt(i); }
  };

  return (
    <div ref={root} className={`cm ${open ? "is-open" : ""}`}>
      <button type="button" className="control cm-btn" role="combobox" aria-label="Currency" aria-haspopup="listbox" aria-expanded={open} aria-controls="currency-list" aria-activedescendant={open ? `currency-${currencies[at].code}` : undefined}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={keys} onBlur={() => setOpen(false)}>
        <span className="cm-now" key={code}><i className="cm-coin" aria-hidden="true">{COIN[code]}</i><span>{code}</span></span>
        <svg className="cm-chev" viewBox="0 0 10 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg>
      </button>
      {/* A pointer that only rests where the list opens does not move the highlight. Pressing a row must not take focus from the button, which would close the list first. */}
      <ul id="currency-list" className="cm-list" role="listbox" aria-label="Currency" style={{ "--at": at } as CSSProperties} onPointerDown={(e) => e.preventDefault()} onMouseDown={(e) => e.preventDefault()}>
        {currencies.map((c, i) => (
          <li key={c.code} id={`currency-${c.code}`} role="option" aria-selected={c.code === code} className={i === at ? "is-at" : ""} style={{ "--i": i } as CSSProperties} onPointerMove={(e) => { if (at !== i && (e.movementX || e.movementY)) setAt(i); }} onClick={() => pick(i)}>
            <i className="cm-coin" aria-hidden="true">{COIN[c.code]}</i>
            <span className="cm-name">{c.name}</span>
            <span className="cm-code">{c.code}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
