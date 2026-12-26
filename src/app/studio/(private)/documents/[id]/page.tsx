import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DocumentEditor from "@/components/studio/DocumentEditor";
import DocumentView from "@/components/studio/DocumentView";
import { requireUser } from "@/lib/studio/auth";
import { getDocument } from "@/lib/studio/documents";
import { getSettings } from "@/lib/studio/settings";

export const metadata: Metadata = { title: "Document" };
export const instant = false;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params, d = /^[0-9a-f-]{36}$/i.test(id) ? await getDocument(id).catch(() => null) : null;
  if (!d) notFound();
  const s = await getSettings(), { seller, ...data } = d.data;
  return (
    <>
      <Link href={d.kind === "quote" ? "/studio/quotes" : "/studio/invoices"} className="st-back">{d.kind === "quote" ? "Quotes" : "Invoices"}</Link>
      {d.status === "draft" ? <DocumentEditor key={d.id} id={d.id} kind={d.kind} saved={data} settings={s} />
        : <DocumentView id={d.id} kind={d.kind} number={d.number!} status={d.status} data={data} issued={d.issued_on!} due={d.due_on!} home={(seller ?? s).state} quote={d.quote_id} project={d.project_id} sent={d.mailed_at ? `Last sent to ${d.mailed_to} on ${d.mailed_at.toLocaleString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })} IST.` : ""} />}
    </>
  );
}
