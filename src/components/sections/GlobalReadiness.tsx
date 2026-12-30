"use client";

import { useState } from "react";
import { markets } from "@/data/siteData";
import { useCurrency } from "@/lib/currency";

/**
 * Pick a market and the printer feeds out a receipt the way a shopper there would get it:
 * currency, tax line, payment options, courier and, for the Middle East, Arabic right to left.
 */
export default function GlobalReadiness() {
  const code = useCurrency();
  // Opens on the market of the chosen currency, until the visitor picks one here.
  const [picked, setActive] = useState<{ i: number; code: string } | null>(null);
  const active = picked?.code === code ? picked.i : markets.findIndex((x) => x.currency.startsWith(code));
  const m = markets[active], r = m.receipt, w = r.words;
  return (
    <section id="global" className="ready dark">
      <div className="wrap">
        <div className="ready-head">
          <p className="kicker">Global readiness</p>
          <h2 className="title" data-split>Pick your market. <span className="dim">We connect what it needs.</span></h2>
        </div>
        <div className="mkt" data-card>
          <div className="mkt-pick" role="group" aria-label="Choose a market">
            {markets.map((x, i) => (
              <button key={x.name} type="button" aria-pressed={i === active} aria-controls="market-details" onClick={() => setActive({ i, code })}>
                <span>{x.name}</span><small>{x.currency}</small>
              </button>
            ))}
          </div>

          <div className="mkt-printer">
            <div className="mkt-slot" aria-hidden="true"><i key={active} /></div>
            <div className="mkt-feed">
              <div key={active} className="mkt-paper" lang={r.lang} dir={r.lang === "ar" ? "rtl" : "ltr"} role="img" aria-label={`Sample receipt for ${m.name}: total ${r.total}, including ${r.taxNote}`}>
                <p className="mkt-paper-top"><b>{w.title}</b><span>#1042</span></p>
                <div className="mkt-lines">
                  <p><span>{w.item}</span><bdi>{r.price}</bdi></p>
                  <p><span>{w.tax}</span><bdi>{r.tax}</bdi></p>
                  <p><span>{w.shipping} <bdi>{r.courier}</bdi></span><span>{w.free}</span></p>
                </div>
                <p className="mkt-total"><span>{w.total}</span><b><bdi>{r.total}</bdi></b></p>
                <p className="mkt-paid">{w.pay}</p>
                <ul dir="ltr">{m.payments.map((p) => <li key={p}>{p}</li>)}</ul>
                <span className="mkt-bars" />
              </div>
            </div>
          </div>

          <dl id="market-details" className="mkt-info" aria-live="polite">
            {[["Payments", m.payments.join(", ")], ["Tax & language", m.local], ["Shipping", m.shipping.join(", ")]].map(([t, d]) => (
              <div key={t}><dt>{t}</dt><dd key={active}>{d}</dd></div>
            ))}
          </dl>
        </div>
        <p className="mkt-note dim">Sample receipts with example tax rates. The payment and shipping companies must approve your own business account, and we agree which ones to connect in your quote.</p>
      </div>
    </section>
  );
}
