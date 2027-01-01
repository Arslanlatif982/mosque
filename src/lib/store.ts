import "server-only";
import { cache } from "react";
import defaults from "@/content/defaults.json";
import { brokenLinks, sectionInfo, sections, type Content, type SectionKey } from "@/content/schema";
import { backend, files, usesDatabase, type Saved } from "./backend";
import { canStore, dataPath, writeSafely } from "./paths";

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

/** Pages use content that is at most a few seconds old. Saving in the panel refreshes it at once. */
const FRESH = 3000;
const shared = globalThis as { imcContent?: { at: number; content: Content } };

export const getContent = cache(async (): Promise<Content> => {
  const last = shared.imcContent;
  if (last && Date.now() - last.at < FRESH) return last.content;
  let content: Content;
  try {
    content = combine(canStore() ? await backend().sections() : {});
  } catch (e) {
    console.error("Saved content could not be read:", e);
    // The copy on disk keeps the website up when the database is not reachable.
    content = last?.content ?? combine(await files.sections().catch(() => ({})));
  }
  shared.imcContent = { at: Date.now(), content };
  return content;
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
  const saved = await backend().sections();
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
  await backend().saveSection(key, result.data, current[key], user);
  const all = { ...saved, [key]: result.data };
  if (usesDatabase()) await writeSafely(dataPath("content.json"), JSON.stringify(all, null, 1)).catch((e) => console.error("The copy on disk was not updated:", e));
  shared.imcContent = { at: Date.now(), content: combine(all) };
  return { ok: true, value: result.data, version: versionOf(result.data) };
}
