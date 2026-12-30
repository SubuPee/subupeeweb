"use client";

import { useState, useTransition } from "react";
import { removeListedEnquiry } from "@/app/studio/actions";
import Sure from "./Sure";

/** Delete on a row of the enquiry list. The list stays where it is: same search, status and page. */
export default function DeleteEnquiry({ id, name }: { id: string; name: string }) {
  const [busy, go] = useTransition(), [failed, setFailed] = useState(false);
  const remove = () => go(async () => { setFailed(false); try { await removeListedEnquiry(id); } catch (e) { if (String((e as { digest?: string })?.digest).startsWith("NEXT_")) throw e; setFailed(true); } });
  return (
    <div className="st-del">
      <Sure label={busy ? "Deleting…" : "Delete"} about={name} ask="Delete for good?" disabled={busy} onYes={remove} />
      <p className="field-error" role="alert">{failed && "Not deleted. Please try again."}</p>
    </div>
  );
}
