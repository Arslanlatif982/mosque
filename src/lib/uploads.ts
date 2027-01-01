import "server-only";
import { randomUUID } from "node:crypto";
import { appendFile, mkdir, open, readdir, rename, rm, stat, statfs } from "node:fs/promises";
import sharp from "sharp";
import { dataPath } from "./store";

const MB = 1024 * 1024;
export const limits = { photo: 30 * MB, video: 400 * MB, file: 30 * MB };
export type UploadKind = keyof typeof limits;
/** nginx accepts 1 MB at a time, so files arrive in pieces smaller than that. */
export const PIECE = 768 * 1024;
export const uploadName = /^[0-9a-f-]{36}\.(webp|mp4|webm|pdf)$/;
const types = { webp: "image/webp", mp4: "video/mp4", webm: "video/webm", pdf: "application/pdf" } as const;
export const typeOf = (name: string) => types[name.split(".").pop() as keyof typeof types];

/** A problem the person can act on. */
export class UploadError extends Error {}

const sizeOf = (file: string) => stat(file).then((s) => s.size, () => 0);

/** Adds one piece. Returns the finished file once the last piece is in, and null before that. */
export async function receive(id: string, kind: UploadKind, offset: number, total: number, piece: Buffer) {
  if (total < 1 || total > limits[kind]) throw new UploadError(`This file is too large. The limit is ${limits[kind] / MB} MB.`);
  const temp = dataPath("incoming", id);
  if (offset === 0) {
    await mkdir(dataPath("incoming"), { recursive: true, mode: 0o700 });
    await tidy();
    const disk = await statfs(dataPath());
    if (disk.bavail * disk.bsize < total * 2 + 1024 * MB) throw new UploadError("The server is running out of space, so this file was not added.");
    await rm(temp, { force: true });
  }
  if ((await sizeOf(temp)) !== offset || offset + piece.length > total) throw new UploadError("The upload was interrupted. Please try again.");
  await appendFile(temp, piece, { mode: 0o600 });
  if (offset + piece.length < total) return null;
  try {
    return await finish(temp, kind);
  } finally {
    await rm(temp, { force: true });
  }
}

/** Removes uploads that were started and never finished. */
async function tidy() {
  for (const f of await readdir(dataPath("incoming"))) {
    const info = await stat(dataPath("incoming", f)).catch(() => null);
    if (info && Date.now() - info.mtimeMs > 86_400_000) await rm(dataPath("incoming", f), { force: true });
  }
}

async function finish(temp: string, kind: UploadKind) {
  await mkdir(dataPath("uploads"), { recursive: true, mode: 0o700 });
  const place = (ext: string) => {
    const name = `${randomUUID()}.${ext}`;
    return { file: dataPath("uploads", name), src: `/uploads/${name}` };
  };
  if (kind === "photo") {
    const to = place("webp");
    try {
      const image = sharp(temp, { limitInputPixels: 120_000_000 });
      if (!["jpeg", "png", "webp", "gif", "heif"].includes((await image.metadata()).format ?? "")) throw new Error("not a photo");
      // Turns the photo upright, and leaves out the place and camera details that phones store.
      const { width, height } = await image.rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(to.file);
      return { src: to.src, width, height };
    } catch {
      await rm(to.file, { force: true });
      throw new UploadError("This photo could not be read. Save it as JPG or PNG and try again.");
    }
  }
  const handle = await open(temp);
  const start = Buffer.alloc(16);
  await handle.read(start, 0, 16, 0).finally(() => handle.close());
  let ext: string;
  if (kind === "file") {
    if (start.subarray(0, 5).toString("latin1") !== "%PDF-") throw new UploadError("Choose a PDF file.");
    ext = "pdf";
  } else if (start.subarray(4, 8).toString("latin1") === "ftyp") ext = "mp4";
  else if (start.readUInt32BE(0) === 0x1a45dfa3) ext = "webm";
  else throw new UploadError("Choose an MP4 video.");
  const to = place(ext);
  await rename(temp, to.file);
  return { src: to.src };
}
