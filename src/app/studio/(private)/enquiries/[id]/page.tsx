import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import EnquiryTools from "@/components/studio/EnquiryTools";
import { requireUser } from "@/lib/studio/auth";
import { getEnquiry } from "@/lib/studio/enquiries";
import { FORMS } from "@/lib/studio/labels";

export const metadata: Metadata = { title: "Enquiry" };
export const instant = false;
const isId = (s: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(s);

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params, e = isId(id) ? await getEnquiry(id) : null;
  if (!e) notFound();
  const phone = e.phone.replace(/\D/g, "");
  const facts: [string, React.ReactNode][] = [
    ["Email", <a key="m" href={`mailto:${encodeURIComponent(e.email)}`}>{e.email}</a>],
    ...(e.company ? [["Company", e.company] as [string, string]] : []),
    ...(e.phone ? [["Phone", phone.length > 9 ? <a key="w" href={`https://wa.me/${phone}`} target="_blank" rel="noopener noreferrer">{e.phone} (WhatsApp)</a> : e.phone] as [string, React.ReactNode]] : []),
    ...e.details,
    ["Received", `${e.created_at.toLocaleString("en-GB", { timeZone: "Asia/Kolkata", dateStyle: "long", timeStyle: "short" })} IST`],
  ];
  return (
    <>
      <Link href="/studio" className="st-back">Enquiries</Link>
      <h1 className="st-title">{e.name}</h1>
      <p className="dim st-under">{FORMS[e.form]}{e.suspect && ". Possible spam: a hidden box that only bots tick was ticked."}{!e.emailed && ". You did not get an email for this one."}</p>
      <div className="st-cols">
        <div className="st-tile">
          {e.message && <p className="st-message">{e.message}</p>}
          <dl className="st-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </div>
        <EnquiryTools id={e.id} status={e.status} note={e.note} quotable={e.form !== "careers"} />
      </div>
    </>
  );
}
