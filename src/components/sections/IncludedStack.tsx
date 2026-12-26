"use client";

import { useRef, useState, type CSSProperties } from "react";
import SheetScene from "./SheetScene";

type Item = { t: string; d: string };

function Sheet({ service, i, item }: { service: number; i: number; item: Item }) {
  const [run, setRun] = useState(0);
  const last = useRef(0);
  // Pointing at a sheet plays its picture again, but never cuts a run short.
  const replay = (e: React.PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== "mouse" || !e.currentTarget.classList.contains("is-in") || e.timeStamp - last.current < 4000) return;
    const first = last.current === 0;
    last.current = e.timeStamp;
    if (!first) setRun((n) => n + 1);
  };
  return (
    <li className="sheet" data-card onPointerEnter={replay} style={{ "--i": i } as CSSProperties}>
      <h3>{item.t}</h3>
      <p>{item.d}</p>
      <SheetScene key={run} service={service} item={i} />
    </li>
  );
}

/** What a service includes, as large sheets that pile up while scrolling. Each title stays in view, so the finished pile is a list. */
export default function IncludedStack({ service, items }: { service: number; items: Item[] }) {
  return (
    <ol className="pile" style={{ "--n": items.length } as CSSProperties}>
      {items.map((x, i) => <Sheet key={x.t} service={service} i={i} item={x} />)}
    </ol>
  );
}
