import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { terms } from "@/data/legal";

export const metadata: Metadata = { title: "Terms of Use", description: terms.description, alternates: { canonical: "/terms" } };

export default function Page() {
  return <LegalPage page={terms} />;
}
