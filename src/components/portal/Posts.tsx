import type { Post } from "@/lib/portal/projects";

const when = (d: Date) => new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** Updates, replies and answers, newest first. Used by both sides, so both read the same record. */
export default function Posts({ posts, side, onRemove }: { posts: Post[]; side: "studio" | "client"; onRemove?: (id: string) => void }) {
  if (!posts.length) return <p className="dim">Nothing here yet.</p>;
  return (
    <ol className="pt-posts">
      {posts.map((p) => (
        <li key={p.id} className={p.from_client === (side === "client") ? "is-mine" : undefined}>
          <p className="pt-by"><b>{p.name}</b> <time dateTime={new Date(p.created_at).toISOString()}>{when(p.created_at)} IST</time></p>
          {p.kind !== "message" && <p className={`pt-answer is-${p.kind}`}>{p.kind === "approved" ? "Approved" : "Asked for changes"}: {p.step}</p>}
          {p.text && <p className="pt-text">{p.text}</p>}
          {onRemove && !p.from_client && <button type="button" className="st-link" onClick={() => onRemove(p.id)}>Remove</button>}
        </li>
      ))}
    </ol>
  );
}
