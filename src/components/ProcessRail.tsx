"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { stepScenes } from "./StepScenes";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Steps on a rail. On wide screens the section holds still while scrolling carries a light along
 * the line: each step it reaches turns blue and its drawing builds up. On smaller screens, and
 * with reduced motion, nothing is pinned and each card plays as it scrolls into view.
 */
export default function ProcessRail({ items, children }: { items: { title: string; text: string }[]; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current!;
    const pin = root.querySelector<HTMLElement>(".prail-pin")!;
    const line = root.querySelector<HTMLElement>(".prail-line")!;
    const count = root.querySelector<HTMLElement>(".prail-count b")!;
    const steps = [...root.querySelectorAll<HTMLElement>(".prail-step")];
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = innerHeight, r = root.getBoundingClientRect();
      const run = root.offsetHeight - pin.offsetHeight;
      let p: number, reached: number;
      if (run > 0) {
        // Finishes a little early, so the last step is held before the page moves on.
        p = Math.min(1, Math.max(0, (-r.top / run) * 1.1));
        reached = r.top > vh * 0.4 ? 0 : Math.min(steps.length, Math.floor(p * steps.length) + 1);
      } else {
        const tip = vh * 0.72, l = line.getBoundingClientRect();
        reached = steps.filter((s) => { const c = s.getBoundingClientRect(); return c.top + Math.min(c.height / 2, 140) < tip; }).length;
        p = l.height > l.width ? Math.min(1, Math.max(0, (tip - l.top) / l.height)) : reached / steps.length;
      }
      root.style.setProperty("--progress", p.toFixed(4));
      count.textContent = pad(Math.max(1, reached));
      steps.forEach((s, i) => {
        s.toggleAttribute("data-passed", i < reached);
        s.toggleAttribute("data-now", i === reached - 1);
      });
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };

    const ro = new ResizeObserver(queue);
    ro.observe(root);
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    update();
    return () => { ro.disconnect(); removeEventListener("scroll", queue); removeEventListener("resize", queue); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div ref={ref} className="prail">
      <div className="prail-pin">
        <div className="prail-head">
          {children}
          <span className="prail-count" aria-hidden="true"><b>01</b> / {pad(items.length)}</span>
        </div>
        <div className="prail-body">
          <div className="prail-line" aria-hidden="true"><i /></div>
          <ol className="prail-steps">
            {items.map((s, i) => (
              <li key={s.title} className="prail-step" data-card style={{ "--d": i } as React.CSSProperties}>
                <div className="prail-top"><span>Step {pad(i + 1)}</span><span className="prail-dot" /></div>
                <svg className="scene" viewBox="0 0 200 140" aria-hidden="true">{stepScenes[i]}</svg>
                <h3>{s.title}</h3>
                <p className="dim">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
