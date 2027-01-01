import { currentUser } from "@/lib/auth";
import { limits, PIECE, receive, UploadError, type UploadKind } from "@/lib/uploads";

const answer = (status: number, body: object) => Response.json(body, { status });

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return answer(403, { error: "This upload did not come from the panel." });
  if (!(await currentUser())) return answer(401, { error: "You have been logged out. Open the panel in a new tab, log in, then try again." });
  const q = new URL(request.url).searchParams;
  const id = q.get("id") ?? "", kind = q.get("kind") ?? "", offset = Number(q.get("offset")), total = Number(q.get("total"));
  const length = Number(request.headers.get("content-length"));
  if (!/^[0-9a-f-]{36}$/.test(id) || !Object.hasOwn(limits, kind) || !Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(total) || !(length > 0 && length <= PIECE))
    return answer(400, { error: "The upload was not understood." });
  try {
    return answer(200, { file: await receive(id, kind as UploadKind, offset, total, Buffer.from(await request.arrayBuffer())) });
  } catch (e) {
    if (e instanceof UploadError) return answer(422, { error: e.message });
    console.error("Upload failed:", e);
    return answer(500, { error: "The server could not save this file." });
  }
}
