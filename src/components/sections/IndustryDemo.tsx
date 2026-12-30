"use client";

import { useState } from "react";
import type { TemplateId } from "@/data/siteData";
import { useSample } from "@/lib/currency";

/** A small working example of the one thing each trade needs most. Every figure is made up, and the page says so. */
export default function IndustryDemo({ id }: { id: TemplateId }) {
  const Demo = { fashion: Fashion, electronics: Compare, grocery: Slots, wholesale: Bulk, hybrid: Buyers }[id];
  return <div className="id-stage"><Demo /><p className="id-sample">Sample data</p></div>;
}

function Choices<T extends string>({ label, items, value, onPick, off }: { label: string; items: readonly T[]; value: T; onPick: (x: T) => void; off?: (x: T) => boolean }) {
  return (
    <div className="id-choices" role="group" aria-label={label}>
      <span>{label}</span>
      <div>{items.map((x) => <button key={x} type="button" aria-pressed={x === value} className={off?.(x) ? "is-off" : ""} onClick={() => onPick(x)}>{x}{off?.(x) && <span className="sr">, sold out</span>}</button>)}</div>
    </div>
  );
}

const TEES = { Blue: { fill: "#0022ff", stock: [4, 12, 9, 0] }, Black: { fill: "#141414", stock: [0, 7, 3, 6] }, Sand: { fill: "#d9c7a8", stock: [8, 2, 0, 5] } };
const SIZES = ["S", "M", "L", "XL"] as const;
function Fashion() {
  const [color, setColor] = useState<keyof typeof TEES>("Blue");
  const [size, setSize] = useState<(typeof SIZES)[number]>("M");
  const left = (s: (typeof SIZES)[number]) => TEES[color].stock[SIZES.indexOf(s)];
  return (
    <div className="id-two">
      <svg className="id-tee" viewBox="0 0 200 190" role="img" aria-label={`${color} T-shirt`}>
        <path style={{ fill: TEES[color].fill }} d="M70 12c8 14 52 14 60 0l22 8c14 5 24 17 32 38l8 20-32 14-8-16v96c0 6-4 10-10 10H58c-6 0-10-4-10-10V76l-8 16L8 78l8-20c8-21 18-33 32-38z" />
      </svg>
      <div className="id-panel">
        <Choices label="Color" items={["Blue", "Black", "Sand"]} value={color} onPick={setColor} />
        <Choices label="Size" items={SIZES} value={size} onPick={setSize} off={(s) => !left(s)} />
        <p className="id-out" aria-live="polite"><b>{left(size) ? `${left(size)} left` : "Sold out"}</b>{left(size) ? `${color}, size ${size}` : "The shopper can ask for an email when it is back"}</p>
      </div>
    </div>
  );
}

const SPECS: [string, string | number, string | number][] = [["Screen", "14 in", "14 in"], ["Memory", "16 GB", "32 GB"], ["Storage", "512 GB", "512 GB"], ["Battery", "11 hours", "15 hours"], ["Weight", "1.4 kg", "1.4 kg"], ["Price", 899, 1199]];
function Compare() {
  const money = useSample(), show = (x: string | number) => (typeof x === "number" ? money(x) : x);
  const [only, setOnly] = useState(false);
  return (
    <div className="id-panel id-wide">
      <button type="button" className="id-switch" role="switch" aria-checked={only} onClick={() => setOnly(!only)}><i aria-hidden="true" />Only show differences</button>
      <table className="id-table">
        <thead><tr><td /><th scope="col">Air 14</th><th scope="col">Pro 14</th></tr></thead>
        <tbody>
          {SPECS.map(([k, a, b]) => (
            <tr key={k} className={a === b ? (only ? "is-gone" : "") : only ? "is-key" : ""} aria-hidden={only && a === b}>
              <th scope="row"><div>{k}</div></th><td><div>{show(a)}</div></td><td><div>{show(b)}</div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const AREAS = {
  Center: { fee: 0, min: 15, slots: [["10–11", 0], ["12–1", 3], ["4–5", 8], ["6–7", 0]] },
  North: { fee: 2, min: 25, slots: [["11–12", 5], ["2–3", 0], ["5–6", 2], ["7–8", 6]] },
  South: { fee: 3, min: 30, slots: [["12–1", 0], ["3–4", 4], ["5–6", 7], ["8–9", 1]] },
} as const;
type Area = keyof typeof AREAS;
const firstFree = (a: Area) => AREAS[a].slots.find((s) => s[1])![0] as string;
function Slots() {
  const money = useSample();
  const [area, setArea] = useState<Area>("Center");
  const [slot, setSlot] = useState(firstFree("Center"));
  const a = AREAS[area];
  const pick = (x: Area) => { setArea(x); setSlot(firstFree(x)); };
  return (
    <div className="id-two">
      <svg className="id-map" viewBox="0 0 200 200" aria-hidden="true">
        <path className={area === "North" ? "is-on" : ""} onClick={() => pick("North")} d="M12 20 96 8l88 22 4 50-46-8-42-14-44 12-40 14z" />
        <path className={area === "Center" ? "is-on" : ""} onClick={() => pick("Center")} d="m18 94 40-14 42-12 42 14 46 8-4 34-44 8-40-6-42 8-42-8z" />
        <path className={area === "South" ? "is-on" : ""} onClick={() => pick("South")} d="m16 136 42 8 42-8 40 6 44-8-8 46-70 12-78-10z" />
        <circle cx="100" cy="100" r="7" />
      </svg>
      <div className="id-panel">
        <Choices label="Delivery area" items={["Center", "North", "South"]} value={area} onPick={pick} />
        <div className="id-choices" role="group" aria-label="Delivery time today">
          <span>Today</span>
          <div className="id-slots">{a.slots.map(([t, n]) => <button key={t} type="button" disabled={!n} aria-pressed={t === slot} onClick={() => setSlot(t)}><b>{t}</b><small>{n ? `${n} left` : "Full"}</small></button>)}</div>
        </div>
        <p className="id-out" aria-live="polite"><b>{slot}</b>Delivery {a.fee ? `costs ${money(a.fee)}` : "is free"}, orders from {money(a.min)}</p>
      </div>
    </div>
  );
}

const STEPS = [{ from: 1, price: 64 }, { from: 10, price: 57 }, { from: 25, price: 51 }, { from: 50, price: 45 }];
function Bulk() {
  const money = useSample();
  const [n, setN] = useState(12);
  const at = STEPS.findLastIndex((s) => n >= s.from), step = STEPS[at], saved = n * (STEPS[0].price - step.price);
  return (
    <div className="id-panel id-wide">
      <div className="id-steps" aria-hidden="true">
        {STEPS.map((s, i) => <div key={s.from} className={i === at ? "is-on" : ""} style={{ height: `${28 + (s.price / 64) * 72}%` }}><b>{money(s.price)}</b><span>{s.from}{STEPS[i + 1] ? `–${STEPS[i + 1].from - 1}` : "+"}</span></div>)}
      </div>
      <label className="id-range"><span>Cases</span><input type="range" min={1} max={80} value={n} aria-valuetext={`${n} cases at ${money(step.price)} each`} style={{ "--at": `${((n - 1) / 79) * 100}%` } as React.CSSProperties} onChange={(e) => setN(Number(e.target.value))} /><b>{n}</b></label>
      <p className="id-out" aria-live="polite"><b>{money(n * step.price)}</b>{saved ? `${money(saved)} less than the single-case price` : "Order 10 or more to pay less per case"}</p>
    </div>
  );
}

const BUYERS = { Shopper: { price: 160, min: "1 stool", pay: "Card or wallet", tag: "Retail price" }, "Trade buyer": { price: 112, min: "6 stools", pay: "Invoice, 30 days", tag: "Trade price" } };
function Buyers() {
  const money = useSample();
  const [who, setWho] = useState<keyof typeof BUYERS>("Shopper");
  const b = BUYERS[who];
  return (
    <div className="id-two">
      <svg className={`id-stool ${who === "Trade buyer" ? "is-many" : ""}`} viewBox="0 0 200 200" aria-hidden="true" key={who}>
        {(who === "Trade buyer" ? [0, 1, 2, 3, 4, 5] : [0]).map((i) => (
          <g key={i} transform={who === "Trade buyer" ? `translate(${(i % 3) * 68} ${i < 3 ? 14 : 106}) scale(0.32) translate(0 0)` : "translate(0 -32)"}>
            <path style={{ animationDelay: `${i * 0.06}s` }} d="M52 56h96a10 10 0 0 1 0 20H52a10 10 0 0 1 0-20zM64 76h14l-14 128H50zM122 76h14l14 128h-14zM62 136h76v9H62z" />
          </g>
        ))}
      </svg>
      <div className="id-panel">
        <Choices label="Who is buying" items={["Shopper", "Trade buyer"]} value={who} onPick={setWho} />
        <p className="id-out" aria-live="polite" key={who}><b>{money(b.price)}</b>{b.tag}, oak stool</p>
        <dl className="id-facts" key={b.pay}><div><dt>Minimum order</dt><dd>{b.min}</dd></div><div><dt>Payment</dt><dd>{b.pay}</dd></div></dl>
      </div>
    </div>
  );
}
