import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { heroProducts } from "@/data/previews";
import { Money } from "../Money";

/* The small moving pictures on the "Everything you need" sheets. Sample data only.
   They are paused until the sheet has `.is-in`; styles are the .sc-* rules in stage.css. */

const at = (d: number, o: Record<string, string | number> = {}) => ({ "--d": `${d}s`, ...o }) as CSSProperties;
const [tote, backpack, lamp] = heroProducts;
const Pic = ({ p, d = 0 }: { p: typeof tote; d?: number }) => <span className="sc-pic" style={at(d)}><Image src={p.image} alt="" fill sizes="260px" /></span>;

/** Lines that fill with colour one after another. */
const Rows = ({ rows }: { rows: [string, ReactNode][] }) => (
  <div className="sc-rows">{rows.map(([a, b], i) => <div key={a} style={at(0.5 + i * 0.4)}><b>{a}</b><span>{b}</span></div>)}</div>
);
/** Steps joined by a line that lights them up in turn. */
const Flow = ({ steps }: { steps: [string, string][] }) => (
  <div className="sc-flow">{steps.map(([a, b], i) => <div key={a} style={at(0.4 + i * 0.7)}><b>{a}</b><span>{b}</span></div>)}</div>
);
const Tiles = ({ tiles }: { tiles: [string, string][] }) => (
  <div className="sc-tiles">{tiles.map(([a, b], i) => <div key={a} style={at(0.3 + i * 0.3)}><b>{a}</b><span>{b}</span></div>)}</div>
);
const Code = ({ lines }: { lines: string[] }) => (
  <div className="sc-code">{lines.map((l, i) => <code key={l} style={at(0.3 + i * 0.45, { "--c": l.length })}>{l}</code>)}</div>
);
const Browser = ({ sketch }: { sketch?: boolean }) => (
  <div className={`sc-browser ${sketch ? "is-sketch" : ""}`}>
    <div className="sc-bar"><b>Lumen</b><span>Shop</span><span>Bag</span></div>
    <div className="sc-shelf">{[tote, backpack, lamp].map((p, i) => <div key={p.id}><Pic p={p} d={0.4 + i * 0.2} /><b>{p.name}</b></div>)}</div>
  </div>
);
const Phone = ({ p, d, children }: { p: typeof tote; d: number; children?: ReactNode }) => (
  <div className="sc-phone" style={at(d)}><Pic p={p} d={d + 0.2} /><b>{p.name}</b><em>Buy for <Money n={p.price} /></em>{children}</div>
);
const Bars = () => (
  <div className="sc-bars">
    <div><span>Bookings this week</span><b>128</b></div>
    <div>{[38, 56, 44, 70, 62, 84, 100].map((h, i) => <i key={i} style={at(0.3 + i * 0.09, { "--h": `${h}%` })} />)}</div>
  </div>
);
const Kit = () => (
  <div className="sc-kit">
    <b style={at(0.2)}>Aa</b>
    <div style={at(0.4)}>{["#0022ff", "#7f8fff", "#111111", "#ffffff"].map((c) => <i key={c} style={{ background: c }} />)}</div>
    <em style={at(0.6)}>Button</em>
    <span className="sc-toggle" style={at(0.8)}><i /></span>
  </div>
);
const Sync = () => (
  <div className="sc-sync">
    {["Your shop", "Your ERP"].map((n, i) => <div key={n} style={at(0.3 + i * 0.8)}><span>{n}</span><b><i>42</i><i>41</i></b><span>totes in stock</span></div>)}
  </div>
);
const Watch = () => (
  <div className="sc-watch">
    <svg viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 62L40 58 80 64 120 52 160 60 200 54 240 58 275 50 300 12 330 88 355 60 400 56" /></svg>
    <b style={at(1.5)}>Courier link failed. Team alerted.</b>
  </div>
);
const Pay = () => (
  <div className="sc-pay">
    <div>{["Card", "UPI", "Wallet"].map((m) => <span key={m}>{m}</span>)}</div>
    <em><i>Pay <Money n={86} /></i><i>Paid</i></em>
  </div>
);
const Share = () => (
  <div className="sc-share">{([["Vendor", 72, 72], ["Driver", 14, 38], ["You", 14, 38]] as const).map(([n, a, w], i) => <div key={n} style={at(0.3 + i * 0.25, { "--w": `${w}%` })}><b>{n}</b><span><Money n={a} /></span></div>)}</div>
);
const Invoice = () => (
  <div className="sc-invoice"><p><b>Invoice 1042</b></p><p><span>Everyday tote</span><span><Money n={48} /></span></p><p><span>Studio lamp</span><span><Money n={86} /></span></p><p><b>Total</b><b><Money n={134} /></b></p><em>Refunded</em></div>
);
const Mask = () => (
  <div className="sc-mask">{["4242", "4242", "4242", "4242"].map((g, i) => <span key={i} style={at(0.8 + i * 0.25)}><i>{g}</i>{i < 3 && <i>••••</i>}</span>)}<small>What your site keeps: the last four digits</small></div>
);

// In the order of `services[].included`.
const SCENES: ReactNode[][] = [
  [
    <Browser key="0" />,
    <div key="1" className="sc-phones"><Phone p={backpack} d={0.2} /><Phone p={lamp} d={0.4} /><Phone p={tote} d={0.6} /></div>,
    <Code key="2" lines={["app.post(\"/orders\")", "  check(stock)", "  save(order)", "  201 Created"]} />,
    <Bars key="3" />,
    <Flow key="4" steps={[["Code", "Saved"], ["Tests", "Passed"], ["Live", "Released"]]} />,
    <Rows key="5" rows={[["Source code", "Yours"], ["Hosting account", "Yours"], ["Domain", "Yours"], ["Documentation", "Yours"]]} />,
  ],
  [
    <Rows key="0" rows={[["Can they find the price?", "Watch"], ["Do they finish checkout?", "Measure"], ["Where do they stop?", "Ask"]]} />,
    <Flow key="1" steps={[["Browse", "Screen 1"], ["Product", "Screen 2"], ["Checkout", "Screen 3"]]} />,
    <Browser key="2" sketch />,
    <Kit key="3" />,
    <div key="4" className="sc-phones is-tap"><Phone p={lamp} d={0.2}><u /></Phone><div className="sc-phone sc-done" style={at(1.9)}><b>Order placed</b></div></div>,
    <div key="5" className="sc-devices">{[0, 1, 2].map((i) => <span key={i} style={at(0.2 + i * 0.3)}><Pic p={backpack} d={0.3 + i * 0.3} /></span>)}</div>,
  ],
  [
    <Tiles key="0" tiles={[["Maps", "Connected"], ["Email", "Connected"], ["SMS", "Connected"], ["Analytics", "Connected"]]} />,
    <Sync key="1" />,
    <Code key="2" lines={["GET /products/86", "{ \"name\": \"Studio lamp\",", "  \"sku\": \"LAMP-86\",", "  \"stock\": 27 }"]} />,
    <Flow key="3" steps={[["Order paid", "Event"], ["Invoice", "Sent"], ["Courier", "Booked"]]} />,
    <Rows key="4" rows={[["Customers", "Moved, checked"], ["Orders", "Moved, checked"], ["Products", "Moved, checked"]]} />,
    <Watch key="5" />,
  ],
  [
    <Pay key="0" />,
    <Tiles key="1" tiles={[["January", "Trial"], ["February", "Paid"], ["March", "Paid"], ["April", "Upgraded"]]} />,
    <Share key="2" />,
    <Rows key="3" rows={[["Payment received", <Money key="a" n={134} />], ["Order 1042 found", <Money key="b" n={134} />], ["Amounts compared", "Match"]]} />,
    <Invoice key="4" />,
    <Mask key="5" />,
  ],
];

export default function SheetScene({ service, item }: { service: number; item: number }) {
  return <div className="sc" aria-hidden="true">{SCENES[service][item]}</div>;
}
