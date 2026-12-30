import "server-only";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { site } from "@/data/siteData";
import { C, esc, page, row, text } from "@/lib/emailKit";
import { sendMail } from "@/lib/mailer";
import { dbReady, query, tx } from "./db";

/**
 * Sign-in by emailed code, used by two areas that share nothing but this file: the studio (us) and the
 * portal (clients). Each has its own tables and cookies, so a client can never become a studio user.
 */
/** `idle`: minutes without use after which a session ends. Without it, a session lasts DAYS days. */
type Area = { name: "studio" | "portal"; idle?: number; approved: (email: string) => Promise<boolean> };

const live = process.env.NODE_ENV === "production";
const DAYS = 7, MINUTES = 10, TRIES = 5;
const cookie = (maxAge?: number) => ({ httpOnly: true, secure: live, sameSite: "lax" as const, path: "/", maxAge });
const hash = (s: string) => createHash("sha256").update(s).digest("hex");
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
/** Code and browser together, so a stolen table of hashes is no use without the browser's own secret. */
const seal = (code: string, secret: string) => hash(`${code}:${secret}`);

async function network(area: string) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  return hash(`${area}:${ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip}`);
}

export function signInFor({ name, idle, approved }: Area) {
  // "__Host-" makes the browser refuse the cookie unless it is secure and belongs to this exact site.
  const SESSION = live ? `__Host-${name}` : name, ASK = live ? `__Host-${name}-ask` : `${name}-ask`;
  // Table names come from the two fixed words above, never from a visitor.
  const codes = `${name}_codes`, sessions = `${name}_sessions`, length = `interval '${idle ? `${idle} minutes` : `${DAYS} days`}'`;

  /**
   * Starts a sign-in. The answer is the same for every address, so nobody can find out who is approved.
   * Returns the mail to send, or null; false when there were too many tries.
   */
  async function startSignIn(email: string): Promise<{ mail: (() => Promise<void>) | null } | false> {
    const ip = await network(name), known = await approved(email);
    const secret = randomBytes(32).toString("base64url"), code = String(randomInt(0, 1e8)).padStart(8, "0");
    const ok = await tx(async (c) => {
      // One at a time, so that requests sent together cannot slip past the limits.
      await c.query("select pg_advisory_xact_lock(7302615)");
      await c.query(`delete from ${codes} where created_at < now() - interval '1 hour'`);
      const { rows: [n] } = await c.query<{ mine: number; inbox: number }>(`select count(*) filter (where ip_hash = $1)::int as mine, count(*) filter (where email = $2)::int as inbox from ${codes}`, [ip, email.toLowerCase()]);
      if (n.mine >= 5 || n.inbox >= 15) return false;
      await c.query(`insert into ${codes} (id, email, code_hash, ip_hash) values ($1, $2, $3, $4)`, [hash(secret), email.toLowerCase(), known ? seal(code, secret) : "none", ip]);
      return true;
    });
    if (!ok) return false;
    (await cookies()).set(ASK, secret, cookie(MINUTES * 60));
    return { mail: known ? () => sendMail(codeEmail(email, code, name)) : null };
  }

  /** Checks the code. Each try is counted before it is compared, so guessing in parallel does not help. */
  async function finishSignIn(code: string): Promise<boolean> {
    const jar = await cookies(), secret = jar.get(ASK)?.value;
    if (!secret) return false;
    const [ask] = await query<{ email: string; code_hash: string }>(
      `update ${codes} set tries = tries + 1 where id = $1 and tries < ${TRIES} and created_at > now() - interval '${MINUTES} minutes' returning email, code_hash`, [hash(secret)]);
    if (!ask || !same(ask.code_hash, seal(code, secret)) || !(await approved(ask.email))) return false;
    // Only one request can mark the code as used, so one code opens one session.
    // The row stays to keep counting towards the hourly limit.
    const won = await query(`update ${codes} set code_hash = 'used', tries = 99 where id = $1 and code_hash = $2 returning id`, [hash(secret), ask.code_hash]);
    if (!won.length) return false;
    const token = randomBytes(32).toString("base64url");
    await query(`delete from ${sessions} where expires_at < now()`);
    await query(`insert into ${sessions} (id, email, expires_at) values ($1, $2, now() + ${length})`, [hash(token), ask.email]);
    jar.set(ASK, "", cookie(0));
    // With an idle limit the cookie also goes when the browser closes.
    jar.set(SESSION, token, cookie(idle ? undefined : DAYS * 86400));
    return true;
  }

  /** The signed-in address, or null. Taking an address off the list ends its sessions at once. */
  const currentUser = cache(async (): Promise<string | null> => {
    const token = (await cookies()).get(SESSION)?.value;
    if (!token || !dbReady) return null;
    // With an idle limit, each use starts the time again. The upper bound ends sessions from before there was a limit.
    const [s] = await query<{ email: string }>(idle
      ? `update ${sessions} set expires_at = now() + ${length} where id = $1 and expires_at > now() and expires_at <= now() + ${length} returning email`
      : `select email from ${sessions} where id = $1 and expires_at > now()`, [hash(token)]);
    return s && (await approved(s.email)) ? s.email : null;
  });

  async function signOut(everywhere: boolean) {
    const jar = await cookies(), token = jar.get(SESSION)?.value, user = await currentUser();
    if (token) await query(`delete from ${sessions} where id = $1`, [hash(token)]);
    if (everywhere && user) await query(`delete from ${sessions} where email = $1`, [user]);
    // Not jar.delete(): browsers ignore changes to a "__Host-" cookie that leave out "secure".
    jar.set(SESSION, "", cookie(0));
  }
  return { startSignIn, finishSignIn, currentUser, signOut };
}

function codeEmail(to: string, code: string, area: string) {
  const shown = `${code.slice(0, 4)} ${code.slice(4)}`;
  const lines = [`It works for ${MINUTES} minutes, in the browser where you asked for it.`, "Did not ask for it? Ignore this email. Nobody can get in without the code, so never share it."];
  return {
    to, replyTo: to, subject: `${shown} is your ${site.name} ${area} code`,
    text: [`Your ${area} code: ${shown}`, ...lines].join("\n\n"),
    html: page(`Your ${area} code`, lines[0], [
      row({ bg: C.blue, html: `<div style="font-size:22px;line-height:1;font-weight:800;letter-spacing:-1.1px;color:#ffffff">SUBUPEE</div><div style="padding-top:34px;font-size:16px;color:#ffffff">Your ${area} code</div><div class="big" style="font-size:56px;line-height:1.1;font-weight:600;letter-spacing:-1px;color:#ffffff">${shown}</div>` }),
      row({ bg: C.white, html: lines.map((l) => text(esc(l), "padding-bottom:12px")).join("") }),
    ].join("\n"), true),
  };
}
