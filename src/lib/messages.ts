import "server-only";
import { randomUUID } from "node:crypto";
import { readdir, readFile, rm } from "node:fs/promises";
import { dataPath, writeSafely } from "./store";

export type Message = { id: string; at: string; subject: string; text: string; replyTo: string };
const name = /^[0-9TZ-]+-[0-9a-f]{8}\.json$/;
const MAX = 5000;
const files = async () => (await readdir(dataPath("messages")).catch(() => [] as string[])).filter((n) => name.test(n)).sort().reverse();

export async function keepMessage(m: Omit<Message, "id" | "at">) {
  if ((await files()).length >= MAX) throw new Error("The message box is full");
  const at = new Date().toISOString();
  await writeSafely(dataPath("messages", `${at.replace(/[:.]/g, "-")}-${randomUUID().slice(0, 8)}.json`), JSON.stringify({ at, ...m }));
}
export async function listMessages(): Promise<{ total: number; messages: Message[] }> {
  const all = await files();
  const read = await Promise.all(all.slice(0, 100).map(async (id) => {
    try {
      return { id, ...JSON.parse(await readFile(dataPath("messages", id), "utf8")) } as Message;
    } catch {
      return null;
    }
  }));
  return { total: all.length, messages: read.filter((m) => m !== null) };
}
export async function deleteMessage(id: string) {
  if (name.test(id)) await rm(dataPath("messages", id), { force: true });
}
