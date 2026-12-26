import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PortalOff from "@/components/studio/PortalOff";
import ProjectEditor from "@/components/studio/ProjectEditor";
import { requireUser } from "@/lib/studio/auth";
import { filesOn } from "@/lib/studio/storage";
import { getProject } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "Project" };
export const instant = false;

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const data = await getProject((await params).id);
  if (!data) notFound();
  return <><Link href="/studio/projects" className="st-back">Projects</Link><PortalOff /><ProjectEditor key={data.project.id} {...data} storage={filesOn} /></>;
}
