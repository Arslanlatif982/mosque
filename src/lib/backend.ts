import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { Pool, type PoolClient } from "pg";
import { dataPath, writeSafely } from "./paths";

/** Keeps edits, earlier versions, form messages and logins: in PostgreSQL when DATABASE_URL is set, in files otherwise. */
export type Saved = Record<string, unknown>;
export type Earlier = { id: string; key: string; at: string; user: string; value: unknown };
export type Message = { id: string; at: string; subject: string; text: string; replyTo: string };
type Backend = {
  sections(): Promise<Saved>;
  /** Stores the new value, and keeps the one it replaces. */
  saveSection(key: string, value: unknown, before: unknown, user: string): Promise<void>;
  history(limit: number): Promise<Earlier[]>;
  earlier(id: string): Promise<Earlier | null>;
  addMessage(m: Omit<Message, "id" | "at">): Promise<void>;
  messages(limit: number): Promise<{ total: number; messages: Message[] }>;
  deleteMessage(id: string): Promise<void>;
  users(): Promise<Record<string, string>>;
  setUser(name: string, password: string): Promise<void>;
  secret(): Promise<string>;
};
const KEEP_HISTORY = 200;
const MAX_MESSAGES = 5000;

// ---- Files

async function readJson<T>(fallback: T, ...parts: string[]): Promise<T> {
  try {
    return JSON.parse(await readFile(dataPath(...parts), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw e;
  }
}
const historyName = /^[0-9TZ-]+-[a-z]+\.json$/;
const messageName = /^[0-9TZ-]+-[0-9a-f]{8}\.json$/;
const names = async (folder: string, pattern: RegExp) =>
  (await readdir(dataPath(folder)).catch(() => [] as string[])).filter((n) => pattern.test(n)).sort().reverse();
const readAll = async <T>(folder: string, list: string[]) =>
  (await Promise.all(list.map(async (id) => readJson<object | null>(null, folder, id).then((v) => v && ({ id, ...v } as T), () => null)))).filter((v) => v !== null);
const stamp = (at: string) => at.replace(/[:.]/g, "-");

export const files: Backend = {
  sections: () => readJson({}, "content.json"),
  async saveSection(key, value, before, user) {
    const at = new Date().toISOString();
    await writeSafely(dataPath("history", `${stamp(at)}-${key}.json`), JSON.stringify({ key, at, user, value: before }));
    await writeSafely(dataPath("content.json"), JSON.stringify({ ...(await files.sections()), [key]: value }, null, 1));
    await Promise.all((await names("history", historyName)).slice(KEEP_HISTORY).map((f) => rm(dataPath("history", f), { force: true })));
  },
  history: async (limit) => readAll<Earlier>("history", (await names("history", historyName)).slice(0, limit)),
  earlier: async (id) => (historyName.test(id) ? ((await readAll<Earlier>("history", [id]))[0] ?? null) : null),
  async addMessage(m) {
    if ((await names("messages", messageName)).length >= MAX_MESSAGES) throw new Error("The message box is full");
    const at = new Date().toISOString();
    await writeSafely(dataPath("messages", `${stamp(at)}-${randomUUID().slice(0, 8)}.json`), JSON.stringify({ at, ...m }));
  },
  async messages(limit) {
    const all = await names("messages", messageName);
    return { total: all.length, messages: await readAll<Message>("messages", all.slice(0, limit)) };
  },
  async deleteMessage(id) {
    if (messageName.test(id)) await rm(dataPath("messages", id), { force: true });
  },
  users: () => readJson({}, "users.json"),
  async setUser(name, password) {
    await writeSafely(dataPath("users.json"), JSON.stringify({ ...(await files.users()), [name]: password }));
  },
  async secret() {
    const file = dataPath("secret");
    try {
      return await readFile(file, "utf8");
    } catch {
      await mkdir(dataPath(), { recursive: true, mode: 0o700 });
      await writeFile(file, randomBytes(32).toString("hex"), { mode: 0o600, flag: "wx" }).catch(() => {});
      return readFile(file, "utf8");
    }
  },
};

// ---- PostgreSQL

const TABLES = `
  create table if not exists content (section text primary key, value jsonb not null, updated_at timestamptz not null default now(), updated_by text not null);
  create table if not exists history (id bigint generated always as identity primary key, section text not null, value jsonb not null, saved_at timestamptz not null default now(), saved_by text not null);
  create table if not exists messages (id uuid primary key default gen_random_uuid(), sent_at timestamptz not null default now(), subject text not null, body text not null, reply_to text not null);
  create index if not exists messages_sent_at on messages (sent_at desc);
  create table if not exists users (name text primary key, password text not null);
  create table if not exists settings (name text primary key, value text not null);`;

/** Brings over what was saved in files before the database existed. Runs once. */
async function importFiles(c: PoolClient) {
  const done = await c.query("insert into settings values ('files-imported', $1) on conflict do nothing", [new Date().toISOString()]);
  if (!done.rowCount) return;
  for (const [k, v] of Object.entries(await files.sections()))
    await c.query("insert into content (section, value, updated_by) values ($1, $2, 'files') on conflict do nothing", [k, JSON.stringify(v)]);
  for (const h of (await files.history(KEEP_HISTORY)).reverse())
    await c.query("insert into history (section, value, saved_at, saved_by) values ($1, $2, $3, $4)", [h.key, JSON.stringify(h.value), h.at, h.user]);
  for (const m of (await files.messages(MAX_MESSAGES)).messages)
    await c.query("insert into messages (sent_at, subject, body, reply_to) values ($1, $2, $3, $4)", [m.at, m.subject, m.text, m.replyTo]);
  for (const [name, password] of Object.entries(await files.users()))
    await c.query("insert into users values ($1, $2) on conflict do nothing", [name, password]);
  await c.query("insert into settings values ('secret', $1) on conflict do nothing", [await files.secret()]);
}

async function inTransaction<T>(pool: Pool, work: (c: PoolClient) => Promise<T>) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    const result = await work(c);
    await c.query("commit");
    return result;
  } catch (e) {
    await c.query("rollback").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

const shared = globalThis as { imcDatabase?: { pool: Pool; ready: Promise<void> | null } };
async function database() {
  const d = (shared.imcDatabase ??= {
    pool: new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 3000, query_timeout: 8000 }).on("error", (e) => console.error("Database connection lost:", e.message)),
    ready: null,
  });
  d.ready ??= inTransaction(d.pool, async (c) => {
    await c.query("select pg_advisory_xact_lock(7203107)");
    await c.query(TABLES);
    await importFiles(c);
  }).catch((e) => {
    d.ready = null;
    throw e;
  });
  await d.ready;
  return d.pool;
}
const rows = async <T>(sql: string, values: unknown[] = []) => (await (await database()).query(sql, values)).rows as T[];
const isId = (id: string) => /^\d{1,18}$/.test(id);
const HISTORY = `select id::text, section as key, to_char(saved_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as at, saved_by as user, value from history`;

const postgres: Backend = {
  sections: async () => Object.fromEntries((await rows<{ section: string; value: unknown }>("select section, value from content")).map((r) => [r.section, r.value])),
  async saveSection(key, value, before, user) {
    await inTransaction(await database(), async (c) => {
      await c.query("insert into history (section, value, saved_by) values ($1, $2, $3)", [key, JSON.stringify(before), user]);
      await c.query(
        "insert into content (section, value, updated_by) values ($1, $2, $3) on conflict (section) do update set value = excluded.value, updated_by = excluded.updated_by, updated_at = now()",
        [key, JSON.stringify(value), user],
      );
      await c.query("delete from history where id <= (select id from history order by id desc offset $1 limit 1)", [KEEP_HISTORY]);
    });
  },
  history: (limit) => rows(`${HISTORY} order by history.id desc limit $1`, [limit]),
  earlier: async (id) => (isId(id) ? ((await rows<Earlier>(`${HISTORY} where id = $1`, [id]))[0] ?? null) : null),
  async addMessage(m) {
    const added = await rows(`insert into messages (subject, body, reply_to) select $1, $2, $3 where (select count(*) from messages) < ${MAX_MESSAGES} returning id`, [m.subject, m.text, m.replyTo]);
    if (!added.length) throw new Error("The message box is full");
  },
  async messages(limit) {
    const [count, messages] = await Promise.all([
      rows<{ n: number }>("select count(*)::int as n from messages"),
      rows<Message>(`select id::text, to_char(sent_at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as at, subject, body as text, reply_to as "replyTo" from messages order by sent_at desc limit $1`, [limit]),
    ]);
    return { total: count[0]!.n, messages };
  },
  async deleteMessage(id) {
    if (/^[0-9a-f-]{36}$/.test(id)) await rows("delete from messages where id = $1", [id]);
  },
  users: async () => Object.fromEntries((await rows<{ name: string; password: string }>("select name, password from users")).map((r) => [r.name, r.password])),
  async setUser(name, password) {
    await rows("insert into users values ($1, $2) on conflict (name) do update set password = excluded.password", [name, password]);
  },
  async secret() {
    await rows("insert into settings values ('secret', $1) on conflict do nothing", [randomBytes(32).toString("hex")]);
    return (await rows<{ value: string }>("select value from settings where name = 'secret'"))[0]!.value;
  },
};

export const usesDatabase = () => Boolean(process.env.DATABASE_URL);
export const backend = () => (usesDatabase() ? postgres : files);
