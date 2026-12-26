import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectPage from "@/components/portal/ProjectPage";
import { isId, readView } from "@/lib/portal/projects";
import { requireUser } from "@/lib/studio/auth";

export const metadata: Metadata = { title: "As the client sees it" };
export const instant = false;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params, view = isId(id) ? await readView(id) : null;
  if (!view) notFound();
  return <><Link href={`/studio/projects/${id}`} className="st-back">Back to the project</Link><p className="st-tile st-todo st-off">This is what your client sees. The buttons do nothing here.</p><ProjectPage view={view} preview /></>;
}
