import "server-only";
import { BlobNotFoundError, del, get, head, issueSignedToken, presignUrl } from "@vercel/blob";

/**
 * Client files, in a private Vercel Blob store. Nothing in it has a public address: files go up with a
 * signed link for one file, and come down only through our own routes. Vercel sets the variables when the
 * store is connected. On your own computer: npm run studio:files
 */
export const filesOn = Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
// The file's own name is never part of its address.
const at = (id: string) => `files/${id}`;

/** A link that lets one browser store one new file, no larger than `size`, for a short time. */
export async function uploadLink(id: string, size: number, minutes: number): Promise<string> {
  const limits = { pathname: at(id), maximumSizeInBytes: size, validUntil: Date.now() + minutes * 60_000 };
  const token = await issueSignedToken({ ...limits, operations: ["put"], abortSignal: AbortSignal.timeout(8000) });
  return (await presignUrl(token, { ...limits, operation: "put", access: "private", allowOverwrite: false, addRandomSuffix: false })).presignedUrl;
}

/**
 * The stored file, or null when there is none. `first` asks for only the first bytes.
 * The stop signal must stay: without one, Next.js keeps a second copy of the whole file in memory.
 */
export async function openFile(id: string, stop: AbortSignal, first?: number): Promise<{ size: number; stream: ReadableStream<Uint8Array> } | null> {
  const found = await head(at(id), { abortSignal: AbortSignal.timeout(8000) }).catch((e) => { if (e instanceof BlobNotFoundError) return null; throw e; });
  const file = found && (await get(found.url, { access: "private", useCache: false, abortSignal: stop, ...(first && { headers: { range: `bytes=0-${first - 1}` } }) }));
  return file?.stream ? { size: found!.size, stream: file.stream } : null;
}

/** Deleting something that is already gone is fine. */
export const eraseFiles = (ids: string[]) => (ids.length ? del(ids.map(at), { abortSignal: AbortSignal.timeout(8000) }) : Promise.resolve());
