import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "Your project", template: "%s | Subupee" }, robots: { index: false, follow: false, nocache: true } };

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <div className="studio portal">{children}</div>;
}
