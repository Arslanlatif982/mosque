import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import defaults from "@/content/defaults.json";
import { brokenLinks, sectionInfo, sections, type Content, type SectionKey } from "@/content/schema";

/**
 * Where edits, uploads, logins and messages are kept. On the server this is /var/www/mosque/data,
 * beside the installed versions, so publishing new code never touches it.
 */
export function dataDir() {
  if (process.env.DATA_DIR) return path.resolve(process.env.DATA_DIR);
  const here = process.cwd();
  return path.basename(path.dirname(here)) === "releases" ? path.resolve(here, "../../data") : path.join(here, ".data");
}
/** Vercel has no lasting disk, so the panel and saved messages only work on a server. */
export const canStore = () => Boolean(process.env.DATA_DIR) || !process.env.VERCEL;
export const dataPath = (...parts: string[]) => path.join(/* turbopackIgnore: true */ dataDir(), ...parts);

export async function writeSafely(file: string, data: string) {
  await mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  const temp = `${file}.${randomUUID()}.tmp`;
  await writeFile(temp, data, { mode: 0o600 });
  await rename(temp, file);
}

type Saved = Partial<Record<SectionKey, unknown>>;
const keys = Object.keys(sections) as SectionKey[];

/** Adds fields that a newer version of the site introduced. Lists are left as saved. */
const plain = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
function fill(base: unknown, saved: unknown): unknown {
  if (saved === undefined) return base;
  if (!plain(base) || !plain(saved)) return saved;
  return { ...saved, ...Object.fromEntries(Object.entries(base).map(([k, v]) => [k, fill(v, saved[k])])) };
}

export function combine(saved: Saved): Content {
  return Object.fromEntries(
    keys.map((key) => {
      const original = (defaults as Record<SectionKey, unknown>)[key];
      const result = sections[key].safeParse(fill(original, saved[key]));
      if (!result.success) console.error(`Saved content for "${key}" does not fit this version, so the original is shown:`, result.error.issues);
      return [key, result.success ? result.data : original];
    }),
  ) as Content;
}

async function readSaved(): Promise<Saved> {
  try {
    return JSON.parse(await readFile(dataPath("content.json"), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return {};
    throw e;
  }
}

let last: { stamp: string; content: Content } | null = null;
/** The current content. The file is read again only after it changes. */
export const getContent = cache(async (): Promise<Content> => {
  const info = canStore() ? await stat(dataPath("content.json")).catch(() => null) : null;
  const stamp = info ? `${info.mtimeMs}-${info.ino}-${info.size}` : "none";
  if (last?.stamp === stamp) return last.content;
  try {
    const content = combine(info ? await readSaved() : {});
    last = { stamp, content };
    return content;
  } catch (e) {
    console.error("Saved content could not be read:", e);
    return last?.content ?? combine({});
  }
});

export const versionOf = (value: unknown) => {
  let h = 5381;
  for (const ch of JSON.stringify(value)) h = ((h * 33) ^ ch.charCodeAt(0)) >>> 0;
  return h.toString(36);
};

export type SaveResult =
  | { ok: true; value: unknown; version: string }
  | { ok: false; message: string; issues?: Record<string, string> };

let queue: Promise<unknown> = Promise.resolve();
export function saveSection(key: SectionKey, value: unknown, version: string, user: string): Promise<SaveResult> {
  const job = queue.then(() => save(key, value, version, user));
  queue = job.catch(() => null);
  return job;
}

async function save(key: SectionKey, value: unknown, version: string, user: string): Promise<SaveResult> {
  const saved = await readSaved();
  const current = combine(saved);
  if (versionOf(current[key]) !== version)
    return { ok: false, message: "Someone else changed this while you were editing. Copy anything you need, then reload the page." };
  const result = sections[key].safeParse(value);
  if (!result.success) {
    const issues: Record<string, string> = {};
    for (const i of result.error.issues) issues[i.path.join(".")] ??= i.message;
    return { ok: false, message: "Nothing is saved yet. Check the fields marked in red.", issues };
  }
  const known = new Set(brokenLinks(current).map((b) => b.section + b.path));
  const broken = brokenLinks({ ...current, [key]: result.data }).find((b) => !known.has(b.section + b.path));
  if (broken)
    return {
      ok: false,
      message: broken.section === key
        ? `Nothing is saved yet. There is no page at ${broken.path}.`
        : `Nothing is saved yet. “${sectionInfo[broken.section].title}” still links to ${broken.path}. Change that link first.`,
    };
  const at = new Date().toISOString();
  await writeSafely(dataPath("history", `${at.replace(/[:.]/g, "-")}-${key}.json`), JSON.stringify({ key, at, user, value: current[key] }));
  await writeSafely(dataPath("content.json"), JSON.stringify({ ...saved, [key]: result.data }, null, 1));
  const old = (await readdir(dataPath("history"))).filter((f) => f.endsWith(".json")).sort().slice(0, -200);
  await Promise.all(old.map((f) => rm(dataPath("history", f), { force: true })));
  return { ok: true, value: result.data, version: versionOf(result.data) };
}

export type Earlier = { id: string; key: SectionKey; at: string; user: string; value: unknown };
const historyName = /^[0-9TZ-]+-[a-z]+\.json$/;
export async function earlierVersion(id: string): Promise<Earlier | null> {
  if (!historyName.test(id)) return null;
  try {
    return { id, ...JSON.parse(await readFile(dataPath("history", id), "utf8")) };
  } catch {
    return null;
  }
}
export async function earlierVersions() {
  const names = (await readdir(dataPath("history")).catch(() => [] as string[])).filter((n) => historyName.test(n)).sort().reverse().slice(0, 60);
  return (await Promise.all(names.map(earlierVersion))).filter((v) => v !== null);
}
