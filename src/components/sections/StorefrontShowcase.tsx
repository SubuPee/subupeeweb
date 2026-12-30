"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { industryOf } from "@/data/industries";
import { storefronts } from "@/data/previews";
import { templates, type Prefill } from "@/data/siteData";
import { useSample } from "@/lib/currency";
import CtaAction from "../CtaAction";
import DemoActions from "../DemoActions";

type Template = (typeof templates)[number];
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A street of shopfronts. The open one is a working sample store; the others stay as narrow doors
 * showing a slice of their photo, and widen when chosen. Below 1000px the closed doors become a
 * row of thumbnails above the open store.
 */
export default function StorefrontShowcase() {
  const [open, setOpen] = useState(0);
  const t = templates[open];
  return (
    <div className="street-wrap">
      <ol className="street">
        {templates.map((x, i) => (
          <li key={x.id} className={`door ${open === i ? "is-open" : ""}`}>
            <button type="button" className="door-face" aria-pressed={open === i} aria-label={`Show the ${x.name} store`} inert={open === i} onClick={() => setOpen(i)}>
              <span className="door-num">{pad(i + 1)}</span>
              <span className="door-name">{x.name}</span>
              <span className="door-short">{x.id}</span>
            </button>
            <div className="door-in" inert={open !== i}><ShopStage t={x} /></div>
          </li>
        ))}
      </ol>
      <div className="street-info" key={t.id}>
        <h3>{t.name}</h3>
        <div>
          <p>{t.text}</p>
          <p className="dim">{t.modules.join(", ")}</p>
        </div>
        <div>
          <span className="street-for">{t.audience}</span>
          <Actions t={t} />
        </div>
      </div>
    </div>
  );
}

function Actions({ t }: { t: Template }) {
  const prefill: Prefill = { path: "suite", template: t.id, modules: t.audience === "B2C" ? ["web", "admin", "payments"] : ["web", "b2b", "admin", "payments"] };
  return (
    <div className="show-actions">
      <CtaAction small action={{ type: "prefill", prefill }}>Select This Template</CtaAction>
      <DemoActions quiet demo={t} name={t.name} label="Request Live Preview" prefill={{ ...prefill, request: `Live preview of the ${t.name} storefront` }} />
      <Link className="text-link" href={`/industries/${industryOf(t.id).slug}`}>Learn more<span className="sr"> about stores for {industryOf(t.id).name}</span></Link>
    </div>
  );
}

/** One working sample store. Also shown on its industry page. */
export function ShopStage({ t }: { t: Template }) {
  const money = useSample();
  const shop = storefronts[t.id];
  const [chip, setChip] = useState(0);
  const [cart, setCart] = useState(0);
  const [trade, setTrade] = useState(shop.trade === "only");
  const price = (n: number) => money(trade ? Math.round(n * 0.7) : n);

  return (
    <div className="shop" role="group" aria-label={`${t.name}, sample storefront`} style={{ "--shop": shop.color } as React.CSSProperties}>
      <div className="shop-cover"><Image src={shop.cover} alt={shop.alt} fill sizes="(max-width: 1000px) 92vw, 820px" /></div>
      <div className="shop-top"><b>{shop.brand}</b><span className="shop-cart" aria-live="polite">Cart <i key={cart}>{cart}</i></span></div>
      <p className="shop-headline">{shop.headline}</p>
      <div className="shop-tray">
        <div className="shop-chips">
          {shop.chips.map((c, i) => <button key={c} type="button" aria-pressed={chip === i} onClick={() => setChip(i)}>{c}</button>)}
          {shop.trade === "switch" && <button type="button" className="shop-trade" aria-pressed={trade} onClick={() => setTrade(!trade)}>Trade prices</button>}
          {shop.trade === "only" && <span className="shop-trade">10+ cases: 30% off</span>}
        </div>
        <ul className="shop-items">
          {shop.items.map((x) => (
            <li key={x.name} className={chip && x.chip !== chip ? "is-out" : ""} inert={!!chip && x.chip !== chip}>
              <div className="shop-photo"><Image src={x.image} alt={x.name} fill sizes="(max-width: 1000px) 30vw, 240px" /></div>
              <b>{x.name}</b>
              <span className="shop-price">{price(x.price)}{trade && <s>{money(x.price)}</s>}</span>
              <button type="button" aria-label={`Add ${x.name} to cart`} onClick={() => setCart(cart + 1)}>+</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
