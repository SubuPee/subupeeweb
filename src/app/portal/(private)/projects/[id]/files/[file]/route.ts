import { myFile } from "@/lib/portal/projects";

export async function GET(request: Request, { params }: { params: Promise<{ id: string; file: string }> }) {
  const { id, file } = await params;
  return myFile(id, file, request.signal);
}
