import "server-only";
import { Pool, type PoolClient } from "pg";

/** Vercel's Neon database sets DATABASE_URL (or POSTGRES_URL) by itself. */
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
export const dbReady = Boolean(url);

/** Every table the studio needs. Safe to run again: it only adds what is missing. */
const SCHEMA = `
create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  form text not null, status text not null default 'new', name text not null, email text not null, company text not null default '', phone text not null default '',
  message text not null default '', details jsonb not null default '[]', suspect boolean not null default false, emailed boolean not null default true, note text not null default ''
);
create index if not exists enquiries_created on enquiries (created_at desc);
create table if not exists studio_codes (
  id text primary key, email text not null, code_hash text not null, ip_hash text not null, tries int not null default 0, created_at timestamptz not null default now()
);
create table if not exists studio_sessions (id text primary key, email text not null, created_at timestamptz not null default now(), expires_at timestamptz not null);
create table if not exists studio_settings (id int primary key check (id = 1), data jsonb not null);
create table if not exists documents (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  kind text not null check (kind in ('quote', 'invoice')), number text unique, status text not null default 'draft', data jsonb not null,
  issued_on date, due_on date, enquiry_id uuid references enquiries (id) on delete set null, quote_id uuid references documents (id) on delete set null,
  check (status = 'draft' or number is not null)
);
create index if not exists documents_updated on documents (kind, updated_at desc);
create table if not exists counters (kind text not null, year text not null, last int not null, primary key (kind, year));
create table if not exists projects (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), name text not null, client text not null default '',
  open boolean not null default true, target date, note text not null default '', client_at timestamptz, seen_at timestamptz, noticed_at timestamptz
);
create table if not exists project_people (
  project_id uuid not null references projects (id) on delete cascade, email text not null, name text not null default '', added_at timestamptz not null default now(), invited_at timestamptz, primary key (project_id, email)
);
create index if not exists project_people_email on project_people (email);
create table if not exists project_steps (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references projects (id) on delete cascade, position int not null, title text not null, detail text not null default '',
  status text not null default 'waiting' check (status in ('waiting', 'active', 'review', 'done'))
);
create table if not exists project_posts (
  id uuid primary key default gen_random_uuid(), project_id uuid not null references projects (id) on delete cascade, created_at timestamptz not null default now(),
  from_client boolean not null, email text not null, name text not null, kind text not null check (kind in ('message', 'approved', 'changes')), step text not null default '', text text not null default ''
);
create index if not exists project_posts_project on project_posts (project_id, created_at desc);
create table if not exists project_files (
  id uuid primary key default gen_random_uuid(), project_id uuid references projects (id) on delete set null, created_at timestamptz not null default now(), from_client boolean not null,
  email text not null, sender text not null, name text not null, size bigint not null, ready boolean not null default false
);
create index if not exists project_files_project on project_files (project_id, created_at desc);
create index if not exists project_files_waiting on project_files (created_at) where not ready;
create table if not exists portal_codes (
  id text primary key, email text not null, code_hash text not null, ip_hash text not null, tries int not null default 0, created_at timestamptz not null default now()
);
create table if not exists portal_sessions (id text primary key, email text not null, created_at timestamptz not null default now(), expires_at timestamptz not null);
alter table projects add column if not exists closed_at timestamptz;
alter table documents add column if not exists project_id uuid references projects (id) on delete set null;
alter table documents add column if not exists shared boolean not null default false;
alter table documents add column if not exists mailed_to text not null default '';
alter table documents add column if not exists mailed_at timestamptz;
`;

type State = { pool?: Pool; ready?: Promise<void> };
const state = ((globalThis as { studioDb?: State }).studioDb ??= {});

function pool() {
  if (!url) throw new Error("No database is set up");
  if (!state.pool) {
    state.pool = new Pool({ connectionString: url, max: 4, idleTimeoutMillis: 5000, connectionTimeoutMillis: 6000, query_timeout: 8000 });
    // A connection that drops while idle is replaced on the next query.
    state.pool.on("error", (e) => console.error("[studio] Idle database connection lost:", e.message));
  }
  return state.pool;
}

export async function tx<T>(work: (c: PoolClient) => Promise<T>, prepared = true): Promise<T> {
  if (prepared) await ready();
  const c = await pool().connect();
  let broken: Error | undefined;
  try {
    await c.query("begin");
    const out = await work(c);
    await c.query("commit");
    return out;
  } catch (e) {
    await c.query("rollback").catch((x: Error) => { broken = x; });
    throw e;
  } finally { c.release(broken); }
}

/** Makes the tables once per server. The lock keeps two servers from doing it at the same moment. */
function ready() {
  return (state.ready ??= tx(async (c) => {
    await c.query("select pg_advisory_xact_lock(7302614)");
    await c.query(SCHEMA);
  }, false).catch((e) => { state.ready = undefined; throw e; }));
}

/** Values always go in `params`, never into the text. */
export async function query<T extends object>(text: string, params: unknown[] = []): Promise<T[]> {
  await ready();
  return (await pool().query<T>(text, params)).rows;
}
