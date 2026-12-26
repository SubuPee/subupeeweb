import Link from "next/link";
import { newDocument } from "@/app/studio/actions";
import { listDocuments } from "@/lib/studio/documents";
import { amount, niceDate, today, totals, type Kind } from "@/lib/studio/gst";
import { DOC_STATUSES } from "@/lib/studio/labels";
import { getSettings } from "@/lib/studio/settings";

export default async function DocumentList({ kind }: { kind: Kind }) {
  const [rows, settings] = await Promise.all([listDocuments(kind), getSettings()]);
  const now = today(), name = kind === "quote" ? "Quotes" : "Invoices";
  return (
    <>
      <div className="st-head">
        <h1 className="st-title">{name}</h1>
        <form action={newDocument.bind(null, kind, undefined)}><button className="st-btn is-main">New {kind}</button></form>
      </div>
      {rows.length ? (
        <ul className="st-list">
          {rows.map((d) => {
            const late = kind === "invoice" && d.status === "sent" && d.due_on !== null && d.due_on < now, over = kind === "quote" && d.status === "sent" && d.due_on !== null && d.due_on < now;
            return (
              <li key={d.id}>
                <Link href={`/studio/documents/${d.id}`} className="st-row">
                  <span className="st-who"><b>{d.data.client.name || "No client yet"}</b><span>{d.number ?? "No number yet"}</span></span>
                  <span className="st-sum">{amount(totals(d.data, (d.data.seller ?? settings).state).total, d.data.currency)}</span>
                  <span>{d.issued_on ? niceDate(d.issued_on) : ""}</span>
                  <span className={`st-chip is-${late ? "late" : d.status}`}>{late ? "Overdue" : over ? "Expired" : DOC_STATUSES[d.status]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : <p className="st-empty">{kind === "quote" ? "No quotes yet. Start one here, or from an enquiry." : "No invoices yet. Start one here, or from a quote."}</p>}
    </>
  );
}
