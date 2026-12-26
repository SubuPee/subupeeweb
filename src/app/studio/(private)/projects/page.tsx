import type { Metadata } from "next";
import Link from "next/link";
import { after, connection } from "next/server";
import { newProject } from "@/app/studio/projectActions";
import PortalOff from "@/components/studio/PortalOff";
import { requireUser } from "@/lib/studio/auth";
import { tidyProjects } from "@/lib/studio/files";
import { niceDate } from "@/lib/studio/gst";
import { listProjects } from "@/lib/studio/projects";

export const metadata: Metadata = { title: "Projects" };
export const instant = false;

export default async function Projects() {
  await requireUser();
  const rows = await listProjects();
  await connection(); // only on a real visit: storage cannot be reached while a page is being prepared ahead
  after(tidyProjects);
  return (
    <>
      <div className="st-head"><h1 className="st-title">Projects</h1><form action={newProject.bind(null, "", undefined)}><button className="st-btn is-main">New project</button></form></div>
      <PortalOff />
      {rows.length ? (
        <ul className="st-list">
          {rows.map((p) => (
            <li key={p.id}>
              <Link href={`/studio/projects/${p.id}`} className="st-row">
                <span className="st-who"><b>{p.name}</b><span>{p.client || (p.people ? `${p.people} ${p.people === 1 ? "person" : "people"}` : "No one added yet")}</span></span>
                <span className="st-what">{p.now ?? "No step in progress"}</span>
                <span>{p.target ? niceDate(p.target) : ""}</span>
                <span className={`st-chip${p.unseen ? " is-new" : !p.open ? "" : p.now_status === "review" ? " is-contacted" : ""}`}>{p.unseen ? "New reply" : !p.open ? "Closed" : p.now_status === "review" ? "With client" : "Open"}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : <p className="st-empty">No projects yet. Start one here, or from a quote.</p>}
    </>
  );
}
