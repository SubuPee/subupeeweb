"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { heroProducts } from "@/data/previews";
import { currencies, sample, type Currency } from "@/data/siteData";
import { useCurrency, useSample } from "@/lib/currency";

const v = (o: Record<string, string | number>) => o as CSSProperties;

/* ---------- Full-stack: one order travels from the screen to the database and back ---------- */
// 0 idle, 1 sent, 2-4 server steps, 5 to the database, 6 row saved, 7 reply back, 8 done
const CHECKS = ["Check the stock", "Take the payment", "Save the order"];
const ORDERS = [["1042", "City backpack", 120], ["1041", "Everyday tote", 48], ["1040", "Studio lamp", 86]] as const;
function Order({ seen }: { seen: boolean }) {
  const money = useSample();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!seen || step === 8) return;
    const t = setTimeout(() => setStep(step + 1), step === 0 ? 1100 : 650);
    return () => clearTimeout(t);
  }, [seen, step]);
  const lamp = heroProducts[2];
  const busy = step > 0 && step < 8;
  return (
    <div className="so">
      <section className={step < 2 || step > 6 ? "is-on" : ""}>
        <h2>Interface</h2><p>What people see and tap</p>
        <div className="so-card so-shop">
          <span className="so-pic"><Image src={lamp.image} alt="" fill sizes="(max-width: 760px) 120px, 340px" /></span>
          <div><b aria-live="polite">{step === 8 ? "Order placed" : lamp.name}</b><button type="button" className={step === 1 ? "is-tap" : ""} aria-disabled={busy} onClick={() => { if (!busy) setStep(1); }}>{busy ? "Placing order" : step === 8 ? "Buy again" : `Buy for ${money(lamp.price)}`}</button></div>
        </div>
      </section>
      <span className={`so-link ${step === 1 ? "is-go" : step === 7 ? "is-back" : ""}`} aria-hidden="true" />
      <section className={step > 1 && step < 6 ? "is-on" : ""}>
        <h2>Server</h2><p>The rules behind the screen</p>
        <ul className="so-card so-checks">{CHECKS.map((c, i) => <li key={c} className={step > i + 2 ? "is-ok" : step === i + 2 ? "is-now" : ""}><i aria-hidden="true" />{c}</li>)}</ul>
      </section>
      <span className={`so-link ${step === 5 ? "is-go" : step === 6 ? "is-back" : ""}`} aria-hidden="true" />
      <section className={step === 6 || step === 5 ? "is-on" : ""}>
        <h2>Database</h2><p>Where every order is kept</p>
        <div className="so-card so-rows">
          <div className={`so-new ${step > 5 ? "is-in" : ""}`}><p><b>1043</b><span>{lamp.name}</span><b>{money(lamp.price)}</b></p></div>
          {ORDERS.map(([n, p, a]) => <p key={n}><b>{n}</b><span>{p}</span><b>{money(a)}</b></p>)}
        </div>
      </section>
    </div>
  );
}

/* ---------- UI/UX: drag from wireframe to finished screen ---------- */
function Slider({ seen }: { seen: boolean }) {
  const money = useSample();
  const [cut, setCut] = useState(4);
  const [held, setHeld] = useState(false);
  useEffect(() => { if (seen) setCut(56); }, [seen]);
  const screen = (done: boolean) => (
    <div className={`sg-screen ${done ? "is-done" : ""}`} aria-hidden="true">
      <div className="sg-nav"><b>{done ? "Lumen" : "Logo"}</b><span>Shop</span><span>Story</span><span>Bag</span></div>
      <div className="sg-main">
        <div><p>{done ? "Light, made simple." : "Headline goes here"}</p><small>{done ? "A steel desk lamp for long evenings." : "One line about the product."}</small><em>{done ? `Buy for ${money(86)}` : "Button"}</em></div>
        <div className="sg-pic">{done ? <Image src={heroProducts[2].image} alt="" fill sizes="(max-width: 700px) 45vw, 520px" /> : "Photo"}</div>
      </div>
    </div>
  );
  return (
    <div className={`sg-slide ${held ? "is-held" : ""}`} style={v({ "--cut": `${cut}%` })}>
      {screen(false)}{screen(true)}
      <span className="sg-tag sg-tag-l">Finished</span><span className="sg-tag sg-tag-r">Wireframe</span>
      <span className="sg-handle" aria-hidden="true" />
      <input type="range" min={0} max={100} value={cut} aria-label="Compare the finished design with its wireframe" onPointerDown={() => setHeld(true)} onPointerUp={() => setHeld(false)} onPointerCancel={() => setHeld(false)} onChange={(e) => setCut(Number(e.target.value))} />
    </div>
  );
}

/* ---------- API: send an event and see which systems hear it ---------- */
const NODES = [{ name: "ERP", x: 60, y: 60 }, { name: "CRM", x: 540, y: 60 }, { name: "Courier", x: 60, y: 300 }, { name: "Accounts", x: 540, y: 300 }];
const EVENTS = [
  { name: "New order", code: "order.created", to: [0, 1, 2, 3], result: "Stock reserved, customer updated, pickup booked, invoice raised." },
  { name: "Refund", code: "order.refunded", to: [0, 1, 3], result: "Stock returned, customer updated, credit note raised." },
  { name: "Parcel delivered", code: "parcel.delivered", to: [1, 0], result: "Order closed, customer updated." },
];
function Events() {
  const [e, setE] = useState({ id: 0, n: 0 });
  const ev = EVENTS[e.id];
  return (
    <>
      <div className="sg-events">
        <p>Send an event</p>
        <div role="group" aria-label="Send an event">{EVENTS.map((x, i) => <button key={x.code} type="button" aria-pressed={e.id === i} onClick={() => setE({ id: i, n: e.n + 1 })}>{x.name}</button>)}</div>
        <div className="sg-log" aria-live="polite" key={e.n}><code>{ev.code}</code><span>{ev.result}</span></div>
      </div>
      <svg className="sg-net" viewBox="0 0 680 400" aria-hidden="true" key={e.n}>
        {NODES.map((n, i) => {
          const d = `M340 200C${n.x < 340 ? 240 : 440} 200 ${n.x < 340 ? 260 : 420} ${n.y + 20} ${n.x + (n.x < 340 ? 80 : 0)} ${n.y + 20}`;
          const hit = ev.to.includes(i);
          return <g key={n.name} className={hit ? "is-hit" : ""} style={v({ "--i": ev.to.indexOf(i) })}><path d={d} />{hit && <path className="sg-run" pathLength={1} d={d} />}<rect x={n.x - 40} y={n.y - 14} width="120" height="68" rx="18" /><text x={n.x + 20} y={n.y + 27}>{n.name}</text></g>;
        })}
        <g className="sg-core"><rect x="270" y="145" width="140" height="110" rx="28" /><text x="340" y="209">API</text></g>
      </svg>
    </>
  );
}

/* ---------- Payments: pay, and the money splits ---------- */
function Split() {
  // Starts in the site's currency; trying another one here changes only this picture.
  const site = useCurrency();
  const [picked, setPicked] = useState<{ code: Currency; site: Currency } | null>(null);
  const code = picked?.site === site ? picked.code : site, total = sample(120, code);
  const [paid, setPaid] = useState(false);
  return (
    <div className={`sg-pay ${paid ? "is-paid" : ""}`}>
      <div className="sg-pay-top">
        <div role="group" aria-label="Currency">{currencies.map((x) => <button key={x.code} type="button" aria-pressed={code === x.code} onClick={() => { setPicked({ code: x.code, site }); setPaid(false); }}>{x.code}</button>)}</div>
        <span aria-live="polite">{paid ? "Paid and split" : "One basket, two sellers"}</span>
      </div>
      <p className="sg-total" key={code}>{total}</p>
      <div className="sg-split">
        {["Seller A, 60%", "Seller B, 30%", "You, 10%"].map((t, i) => <div key={t} style={v({ "--w": [60, 30, 10][i], "--i": i })}><b>{sample([72, 36, 12][i], code)}</b><span>{t}</span></div>)}
      </div>
      <button type="button" className="sg-paybtn" onClick={() => setPaid(!paid)}>{paid ? "Start again" : `Pay ${total}`}</button>
    </div>
  );
}

const KIND = ["stack", "design", "api", "pay"];

/** The large interactive picture at the top of each service page, in the order of `services`. */
export default function ServiceStage({ i }: { i: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`stage stage-${KIND[i]} ${seen ? "is-seen" : ""}`}>
      {i === 0 ? <Order seen={seen} /> : i === 1 ? <Slider seen={seen} /> : i === 2 ? <Events /> : <Split />}
      <p className="sg-note">Sample data</p>
    </div>
  );
}
