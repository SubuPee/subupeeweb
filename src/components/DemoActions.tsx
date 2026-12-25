"use client";

import type { Demo, Prefill } from "@/data/siteData";
import { runAction, type SiteAction } from "@/lib/actions";
import CtaAction from "./CtaAction";
import { CtaButton } from "./ui";

/**
 * The demo button on a template, dashboard or app preview. In this order:
 * liveDemoUrl opens the demo in a new tab, loomVideoUrl plays the video in a window here,
 * and with neither the onboarding form opens with the request filled in.
 * With both links set, the video gets a second, smaller link.
 */
export default function DemoActions({ demo, name, label, prefill, quiet }: { demo: Demo; name: string; label: string; prefill: Prefill; quiet?: boolean }) {
  const { liveDemoUrl: live, loomVideoUrl: video } = demo;
  const link = (text: string, action: SiteAction) => <button type="button" className="text-link" onClick={() => runAction(action)}>{text}<span className="sr"> of {name}</span></button>;
  const watch: SiteAction = { type: "video", url: video, title: name };
  const [text, action]: [string, SiteAction] = video ? ["Watch Video Walkthrough", watch] : [label, { type: "prefill", prefill }];

  if (!live) return quiet ? link(text, action) : <CtaAction action={action}>{text}</CtaAction>;
  return (
    <>
      {quiet
        ? <a className="text-link" href={live} target="_blank" rel="noopener noreferrer">Open Live Demo<span className="sr"> of {name} (opens a new tab)</span></a>
        : <CtaButton href={live} newTab>Open Live Demo</CtaButton>}
      {video && link("Watch video", watch)}
    </>
  );
}
