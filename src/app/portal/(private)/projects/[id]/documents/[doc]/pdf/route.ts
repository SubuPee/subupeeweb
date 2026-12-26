import { myDocument } from "@/lib/portal/projects";
import { documentPdf } from "@/lib/studio/pdf";

export async function GET(_: Request, { params }: { params: Promise<{ id: string; doc: string }> }) {
  const { id, doc } = await params, d = await myDocument(id, doc);
  if (d === undefined) return new Response("Please sign in first.", { status: 401 });
  // Numbered documents always carry our details from the day they were made.
  if (!d?.data.seller) return new Response("Not found.", { status: 404 });
  const name = `Subupee-${d.kind === "quote" ? "Quote" : "Invoice"}-${d.number!.replace(/\//g, "-")}.pdf`;
  return new Response(new Uint8Array(await documentPdf(d, d.data.seller)), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${name}"`, "Cache-Control": "private, no-store" } });
}
