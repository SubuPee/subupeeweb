import type { Metadata } from "next";
import DocumentList from "@/components/studio/DocumentList";
import { requireUser } from "@/lib/studio/auth";

export const metadata: Metadata = { title: "Invoices" };
export const instant = false;

export default async function Page() {
  await requireUser();
  return <DocumentList kind="invoice" />;
}
