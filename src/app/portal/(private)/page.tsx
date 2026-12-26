import Link from "next/link";
import { redirect } from "next/navigation";
import { myProjects } from "@/lib/portal/projects";

export const instant = false;

export default async function Page() {
  const rows = await myProjects();
  if (rows.length === 1) redirect(`/portal/projects/${rows[0].id}`);
  return (
    <>
      <div className="st-head"><h1 className="st-title">Your projects</h1></div>
      <ul className="st-list">{rows.map((p) => <li key={p.id}><Link href={`/portal/projects/${p.id}`} className="st-row pt-row"><span className="st-who"><b>{p.name}</b><span>{p.client}</span></span><span>{p.open ? p.now : "Closed"}</span></Link></li>)}</ul>
    </>
  );
}
