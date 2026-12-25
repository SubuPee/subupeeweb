"use client";

import { runAction, type SiteAction } from "@/lib/actions";
import { Arrow, CtaCopy, CtaReveal } from "./ui";

/** Same pill as CtaButton, for things that happen on the page: booking, demo requests, wizard prefill. */
export default function CtaAction({ action, onRun, children, sub, tone = "blue", small }: {
  action: SiteAction; onRun?: () => void; children: string; sub?: string; tone?: "blue" | "white" | "dark" | "graphite"; small?: boolean;
}) {
  return (
    <button type="button" className={`cta cta-${tone} ${small ? "cta-sm" : ""}`} onClick={() => { onRun?.(); runAction(action); }}>
      <CtaCopy sub={sub}>{children}</CtaCopy>
      <CtaReveal label={children} sub={sub} />
      <span className="cta-chip" aria-hidden="true"><Arrow /></span>
    </button>
  );
}
