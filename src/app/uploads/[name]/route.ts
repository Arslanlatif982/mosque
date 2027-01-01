import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { dataPath } from "@/lib/paths";
import { typeOf, uploadName } from "@/lib/uploads";

/** Serves files added in the panel. Videos need the part-by-part answers that Safari asks for. */
export async function GET(request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const info = uploadName.test(name) ? await stat(dataPath("uploads", name)).catch(() => null) : null;
  if (!info) return new Response("Not found", { status: 404 });
  const headers: Record<string, string> = {
    "Content-Type": typeOf(name),
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
  };
  const size = info.size;
  let start = 0, end = size - 1, status = 200;
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    if (range[1] && range[2]) end = Math.min(end, Number(range[2]));
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    status = 206;
    headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
  }
  headers["Content-Length"] = String(end - start + 1);
  return new Response(Readable.toWeb(createReadStream(dataPath("uploads", name), { start, end })) as ReadableStream, { status, headers });
}
