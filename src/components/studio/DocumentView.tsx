"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { copyDocument, makeInvoice, setDocumentStatus } from "@/app/studio/actions";
import { amount, niceDate, quantity, totals, type DocData, type Kind } from "@/lib/studio/gst";
import { DOC_STATUSES, NEXT, PARTS, type DocStatus, type Part } from "@/lib/studio/labels";
import { newProject } from "@/app/studio/projectActions";
import SendDocument from "./SendDocument";
import Sure from "./Sure";
import Totals from "./Totals";

/** A numbered quote or invoice. Its contents are final; only the status moves. */
export default function DocumentView({ id, kind, number, status, data, issued, due, home, quote, project, sent }: { id: string; kind: Kind; number: string; status: DocStatus; data: DocData; issued: string; due: string; home: string; quote: string | null; project: string | null; sent: string }) {
  const [busy, go] = useTransition(), [part, setPart] = useState<Part>("kickoff"), t = totals(data, home), off = status === "cancelled";
  return (
    <>
      <h1 className="st-title">{number}</h1>
      <p className="dim st-under">{data.client.name}. {niceDate(issued)}, {kind === "quote" ? "valid until" : "pay by"} {niceDate(due)}.{off && " Cancelled, but its number stays in your records."}</p>
      <div className="st-cols">
        <div className="st-tile">
          <ul className="st-lines">{t.lines.map((l, i) => <li key={i}><span>{l.text}<small>{quantity(l.qty)} x {amount(l.rate, data.currency)}</small></span><b>{amount(l.taxable, data.currency)}</b></li>)}</ul>
          <Totals t={t} data={data} home={home} />
        </div>
        <div className="st-side">
          <div className="st-actions"><a className="st-btn is-main" href={`/studio/documents/${id}/pdf`} target="_blank">Open the PDF</a><button type="button" className="st-btn" disabled={busy} onClick={() => go(() => copyDocument(id))}>Make a copy</button></div>
          {!off && <SendDocument id={id} kind={kind} email={data.client.email} sent={sent} />}
          {!off && (
            <div className="st-tile"><h2>Status</h2>
              <div className="st-pick" role="group" aria-label="Status">{NEXT[kind].map((k) => <button key={k} type="button" aria-pressed={k === status} disabled={busy} onClick={() => go(() => setDocumentStatus(id, kind, k))}>{DOC_STATUSES[k]}</button>)}</div>
              <Sure label={`Cancel this ${kind}`} ask="It cannot be brought back." yes="Cancel it" disabled={busy} onYes={() => go(() => setDocumentStatus(id, kind, "cancelled"))} />
            </div>
          )}
          {kind === "quote" && !off && (
            <div className="st-tile"><h2>Make an invoice</h2>
              <label className="field"><span>For</span><select value={part} onChange={(e) => setPart(e.target.value as Part)}>{Object.entries(PARTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
              <button type="button" className="st-btn" disabled={busy} onClick={() => go(() => makeInvoice(id, part))}>Make the draft</button>
            </div>
          )}
          {project ? <Link className="st-link" href={`/studio/projects/${project}`}>See its project</Link> : kind === "quote" && !off && <div className="st-tile"><h2>Client project</h2><p className="dim">A page where the client follows the work.</p><button type="button" className="st-btn" disabled={busy} onClick={() => go(() => newProject("", id))}>Start a project</button></div>}
          {quote && kind === "invoice" && <Link className="st-link" href={`/studio/documents/${quote}`}>See its quote</Link>}
        </div>
      </div>
    </>
  );
}
