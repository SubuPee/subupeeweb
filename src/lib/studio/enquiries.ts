import "server-only";
import { retention } from "@/data/siteData";
import type { Lead } from "@/lib/leadSchema";
import { requireUser } from "./auth";
import { dbReady, query } from "./db";
import type { EnquiryStatus } from "./labels";

export type Enquiry = { id: string; created_at: Date; form: Lead["leadType"]; status: EnquiryStatus; name: string; email: string; company: string; phone: string; message: string; details: [string, string][]; suspect: boolean; emailed: boolean; note: string };

/* ---------- Called by the public forms: no sign-in, so these only add ---------- */

/** Saves a form. Returns its id, or null when there is no database or it does not answer; the emails go out either way. */
export async function recordEnquiry(lead: Lead, details: [string, string][]): Promise<string | null> {
  if (!dbReady) return null;
  try {
    const [row] = await query<{ id: string }>(
      "insert into enquiries (form, name, email, company, phone, message, details, suspect) values ($1, $2, $3, $4, $5, $6, $7, $8) returning id",
      [lead.leadType, ...[lead.name, lead.email, lead.company, lead.phone, lead.notes].map(clean), clean(JSON.stringify(details)), Boolean(lead.trap)]);
    return row.id;
  } catch (e) {
    console.error("[studio] Enquiry not saved:", e instanceof Error ? e.message : "unknown error");
    return null;
  }
}
/** Postgres refuses the NUL character, which only broken bots send. */
const clean = (s: string) => s.replace(/\u0000|\\u0000/g, "");
export const markNotEmailed = (id: string) => query("update enquiries set emailed = false where id = $1", [id]).catch(() => null);

/** Deletes what the Privacy Policy says we no longer keep. Runs after each form and whenever the list opens. */
export async function tidyUp() {
  if (!dbReady) return;
  await query(`delete from enquiries where (form = 'careers' and updated_at < now() - interval '${retention.careers} months') or (form <> 'careers' and status <> 'won' and updated_at < now() - interval '${retention.enquiries} months')`)
    .catch((e: Error) => console.error("[studio] Clean-up failed:", e.message));
}

/* ---------- For the studio ---------- */
export const PER_PAGE = 40;
export async function listEnquiries({ status, search, page }: { status: string; search: string; page: number }) {
  await requireUser();
  // "%" and "_" typed in the search box are ordinary characters.
  const like = `%${search.replace(/[\\%_]/g, "\\$&")}%`, hit = "($1 = '%%' or concat_ws(' ', name, email, company, phone, message, note) ilike $1)";
  const [counts, rows] = await Promise.all([
    query<{ status: EnquiryStatus; n: number }>(`select status, count(*)::int as n from enquiries where ${hit} group by status`, [like]),
    query<Enquiry>(`select * from enquiries where ${hit} and ($2 = '' or status = $2) order by created_at desc limit $3 offset $4`, [like, status, PER_PAGE, (page - 1) * PER_PAGE]),
  ]);
  return { counts: Object.fromEntries(counts.map((c) => [c.status, c.n])) as Partial<Record<EnquiryStatus, number>>, rows };
}
export async function getEnquiry(id: string) {
  await requireUser();
  const [row] = await query<Enquiry>("select * from enquiries where id = $1", [id]);
  return row ?? null;
}
export async function updateEnquiry(id: string, change: { status?: EnquiryStatus; note?: string }) {
  await requireUser();
  await query("update enquiries set status = coalesce($2, status), note = coalesce($3, note), updated_at = now() where id = $1", [id, change.status ?? null, change.note ?? null]);
}
export async function deleteEnquiry(id: string) {
  await requireUser();
  await query("delete from enquiries where id = $1", [id]);
}
