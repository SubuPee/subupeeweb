import { isId } from "@/lib/portal/projects";
import { currentUser } from "@/lib/studio/auth";
import { sendFile } from "@/lib/studio/files";

export async function GET(request: Request, { params }: { params: Promise<{ id: string; file: string }> }) {
  if (!(await currentUser())) return new Response("Please sign in to the studio first.", { status: 401 });
  const { id, file } = await params;
  return isId(id) && isId(file) ? sendFile(id, file, request.signal) : new Response("Not found.", { status: 404 });
}
