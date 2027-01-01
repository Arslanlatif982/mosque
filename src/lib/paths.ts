import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Uploads are kept here, and everything else too when there is no database. On the server this is
 * /var/www/mosque/data, beside the installed versions, so publishing new code never touches it.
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
