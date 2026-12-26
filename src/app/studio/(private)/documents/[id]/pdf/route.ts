import { currentUser } from "@/lib/studio/auth";
import { getDocument } from "@/lib/studio/documents";
import { documentPdf } from "@/lib/studio/pdf";
import { getSettings } from "@/lib/studio/settings";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await currentUser())) return new Response("Please sign in to the studio first.", { status: 401 });
  const { id } = await params, d = /^[0-9a-f-]{36}$/i.test(id) ? await getDocument(id).catch(() => null) : null;
  if (!d) return new Response("Not found.", { status: 404 });
  const pdf = await documentPdf(d, await getSettings());
  const name = `Subupee-${d.kind === "quote" ? "Quote" : "Invoice"}-${d.number?.replace(/\//g, "-") ?? "Draft"}.pdf`;
  return new Response(new Uint8Array(pdf), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${name}"`, "Cache-Control": "private, no-store" } });
}
