import type { CSSProperties } from "react";
import { Money } from "../Money";

const v = (o: Record<string, string | number>) => o as CSSProperties;

/** Small moving pictures for the custom services, in the order of `capabilities`. All decorative. */
export const capabilityArt = [
  // Web & SaaS: a workflow plan filling up week by week.
  <div key="web" className="ca-web">
    <div className="ca-web-top"><b>Workflow</b><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span></div>
    {[["Intake", 0, 30], ["Review", 18, 34], ["Approve", 44, 24], ["Produce", 52, 40], ["Deliver", 78, 22]].map(([t, x, w], i) => (
      <div key={t} className="ca-web-row"><span>{t}</span><div><i style={v({ "--x": `${x}%`, "--w": `${w}%`, "--i": i })} /></div></div>
    ))}
    <span className="ca-web-now" />
  </div>,
  // Mobile: two phones rise, then a push notification drops in.
  <div key="app" className="ca-app">
    <div className="ca-phone ca-phone-back"><div><b>Today</b><i /><i /><i /></div></div>
    <div className="ca-phone ca-phone-front">
      <div>
        <p className="ca-push"><b>Out for delivery</b><span>Arriving by 4 PM</span></p>
        <b>Your order</b>
        <ol>{["Placed", "Packed", "On the way", "Delivered"].map((s, i) => <li key={s} style={v({ "--i": i })}>{s}</li>)}</ol>
        <span className="ca-btn">Track live</span>
      </div>
    </div>
  </div>,
  // API: data runs along the cables into one hub.
  <svg key="api" className="ca-api" viewBox="0 0 360 200">
    {["M88 34H130Q180 34 180 84", "M272 34H230Q180 34 180 84", "M88 166H130Q180 166 180 116", "M272 166H230Q180 166 180 116"].map((d, i) => (
      <g key={d}><path d={d} /><path className="ca-pulse" pathLength={1} style={v({ "--i": i })} d={d} /></g>
    ))}
    {([["ERP", 4, 14], ["CRM", 272, 14], ["Courier", 4, 146], ["Store", 272, 146]] as const).map(([t, x, y]) => (
      <g key={t}><rect x={x} y={y} width="84" height="40" rx="12" /><text x={x + 42} y={y + 26}>{t}</text></g>
    ))}
    <g className="ca-hub"><rect x="142" y="68" width="76" height="64" rx="18" /><text x="180" y="107">API</text></g>
  </svg>,
  // Payments: a hand of cards fans out.
  <div key="pay" className="ca-pay">
    {([["Split payout", 84], ["Subscription", 29], ["Checkout", 120]] as const).map(([t, a], i) => (
      <div key={t} style={v({ "--n": i - 1 })}><span>{t}</span><b><Money n={a} /></b></div>
    ))}
  </div>,
];
