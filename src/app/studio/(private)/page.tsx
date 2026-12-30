import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { redirect } from "next/navigation";
import DeleteEnquiry from "@/components/studio/DeleteEnquiry";
import { requireUser } from "@/lib/studio/auth";
import { listEnquiries, PER_PAGE, tidyUp } from "@/lib/studio/enquiries";
import { FORMS, STATUSES, type EnquiryStatus } from "@/lib/studio/labels";

export const metadata: Metadata = { title: "Enquiries" };
export const instant = false;
const when = (d: Date) => d.toLocaleString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default async function Enquiries({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser();
  await tidyUp();
  const p = await searchParams, one = (k: string) => (typeof p[k] === "string" ? p[k] : "");
  const status = one("status") in STATUSES ? one("status") : "", search = one("q").trim().slice(0, 100), page = Math.min(500, Math.max(1, Math.floor(Number(one("page"))) || 1));
  const { counts, rows } = await listEnquiries({ status, search, page });
  const all = Object.values(counts).reduce((a, b) => a + b, 0), total = status ? counts[status as EnquiryStatus] ?? 0 : all;
  const href = (s: string, n = 1) => `/studio?${new URLSearchParams({ ...(s && { status: s }), ...(search && { q: search }), ...(n > 1 && { page: String(n) }) })}`;
  // Deleting the last one on a page leaves it empty: go to the last page that has any.
  if (!rows.length && total && page > 1) redirect(href(status, Math.ceil(total / PER_PAGE)));
  return (
    <>
      <div className="st-head">
        <h1 className="st-title">Enquiries</h1>
        <Form action="/studio" className="st-search" role="search">
          {status && <input type="hidden" name="status" value={status} />}
          <input type="search" name="q" key={search} defaultValue={search} placeholder="Search name, email or message" aria-label="Search enquiries" />
          <button className="st-btn">Search</button>
        </Form>
      </div>
      <nav className="st-tabs" aria-label="Filter by status">
        {[["", "All", all] as const, ...Object.entries(STATUSES).map(([k, v]) => [k, v, counts[k as EnquiryStatus] ?? 0] as const)].map(([k, v, n]) => (
          <Link key={k} href={href(k)} aria-current={status === k ? "page" : undefined}>{v} <span>{n}</span></Link>
        ))}
      </nav>
      {rows.length ? (
        <ul className="st-list">
          {rows.map((e) => (
            <li key={e.id} className="st-withdel">
              <Link href={`/studio/enquiries/${e.id}`} className="st-row">
                <span className="st-who"><b>{e.name}</b><span>{e.company || e.email}</span></span>
                <span className="st-what">{FORMS[e.form]}{e.suspect && <em>Possible spam</em>}{!e.emailed && <em>Not emailed</em>}</span>
                <time dateTime={e.created_at.toISOString()}>{when(e.created_at)}</time>
                <span className={`st-chip is-${e.status}`}>{STATUSES[e.status]}</span>
              </Link>
              <DeleteEnquiry id={e.id} name={e.name} />
            </li>
          ))}
        </ul>
      ) : <p className="st-empty">{search || status ? "Nothing matches. Try another word or status." : "No enquiries yet. Each form sent on the website will show up here."}</p>}
      {total > PER_PAGE && <nav className="st-pages" aria-label="Pages">{page > 1 && <Link className="st-btn" href={href(status, page - 1)}>Newer</Link>}<span>Page {page} of {Math.ceil(total / PER_PAGE)}</span>{page * PER_PAGE < total && <Link className="st-btn" href={href(status, page + 1)}>Older</Link>}</nav>}
    </>
  );
}
