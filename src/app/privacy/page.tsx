import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { privacy } from "@/data/legal";

export const metadata: Metadata = { title: "Privacy Policy", description: privacy.description, alternates: { canonical: "/privacy" } };

export default function Page() {
  return <LegalPage page={privacy} />;
}
