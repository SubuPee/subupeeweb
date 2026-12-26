/** What may be sent, and how each kind of file really begins. Used in the browser and on the server. */
export const MAX_FILE = 50 * 1024 * 1024, MAX_PROJECT = 500 * 1024 * 1024;

const starts = (...options: string[]) => (b: Uint8Array) => options.some((o) => (o.match(/../g) ?? []).every((x, i) => x === ".." || b[i] === parseInt(x, 16)));
const zip = starts("504b0304"), office = starts("d0cf11e0a1b11ae1");
// Text has no zero bytes, unless it says that it is UTF-16.
const text = (b: Uint8Array) => starts("fffe", "feff")(b) || !b.includes(0);
const TYPES: Record<string, (b: Uint8Array) => boolean> = {
  jpg: starts("ffd8ff"), jpeg: starts("ffd8ff"), png: starts("89504e470d0a1a0a"), gif: starts("47494638"), webp: starts("52494646........57454250"), heic: starts("........66747970"), heif: starts("........66747970"),
  pdf: starts("255044462d"), docx: zip, xlsx: zip, pptx: zip, zip, doc: office, xls: office, ppt: office, txt: text, csv: text,
  ttf: starts("00010000", "74727565"), otf: starts("4f54544f"), woff: starts("774f4646"), woff2: starts("774f4632"),
};
export const ACCEPT = Object.keys(TYPES).map((t) => `.${t}`).join(",");
export const ALLOWED = "pictures, PDF, Word, Excel, PowerPoint, text, ZIP and fonts, up to 50 MB each";

const ending = (name: string) => name.match(/.\.([a-z0-9]+)$/i)?.[1].toLowerCase() ?? "";
export const looksRight = (name: string, begin: Uint8Array) => Object.hasOwn(TYPES, ending(name)) && TYPES[ending(name)](begin);

/** Without folders, hidden characters or signs that can turn a name around. Long names keep their ending. */
export function cleanName(name: string) {
  const s = name.normalize("NFC").replace(/^[\s\S]*[\\/]/, "").replace(/[\p{C}\p{Zl}\p{Zp}<>:"|?*]/gu, "").replace(/\s+/g, " ").trim();
  const end = ending(s);
  return s.length <= 150 ? s : `${[...s].slice(0, 140 - end.length).join("")}.${end}`;
}
/** Why a file cannot be sent, or "" when it can. */
export function refusal(name: string, size: number) {
  const n = cleanName(name);
  if (!Object.hasOwn(TYPES, ending(n)) || n.length < 3) return `"${n.slice(0, 80)}" cannot be sent. You can send ${ALLOWED}. Put anything else in a ZIP.`;
  if (!Number.isSafeInteger(size) || size < 1) return `"${n}" is empty.`;
  if (size > MAX_FILE) return `"${n}" is larger than 50 MB.`;
  return "";
}
export const niceSize = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
