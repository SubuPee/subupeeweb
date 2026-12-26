import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectPage from "@/components/portal/ProjectPage";
import { myProject, myProjects } from "@/lib/portal/projects";

export const instant = false;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const mine = await myProject((await params).id);
  if (!mine) notFound();
  return <>{(await myProjects()).length > 1 && <Link href="/portal" className="st-back">Your projects</Link>}<ProjectPage view={mine.view} /></>;
}
