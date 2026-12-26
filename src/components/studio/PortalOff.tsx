import { portalOn } from "@/lib/portal/auth";

export default function PortalOff() {
  return portalOn ? null : <p className="st-tile st-todo st-off">The client portal is switched off. You can prepare projects here, but clients cannot open them. You can still email them an update, and email a quote or invoice from its own page.</p>;
}
