import type { Photo, Video } from "@/content/schema";

/** Smaller than the 1 MB that the web server accepts at a time. */
const PIECE = 700 * 1024;
type Step = (text: string) => void;

async function send<T>(file: Blob, kind: "photo" | "video" | "file", step: Step, name: string): Promise<T> {
  const id = crypto.randomUUID();
  for (let offset = 0; offset < file.size || offset === 0; offset += PIECE) {
    step(`Adding ${name}: ${Math.round((offset / (file.size || 1)) * 100)}%`);
    const res = await fetch(`/admin/upload?id=${id}&kind=${kind}&offset=${offset}&total=${file.size}`, {
      method: "POST",
      headers: { "Content-Type": "application/octet-stream" },
      body: file.slice(offset, offset + PIECE),
    }).catch(() => null);
    const answer = await res?.json().catch(() => null);
    if (!res?.ok) throw new Error(answer?.error ?? "The upload stopped. Check your connection and try again.");
    if (answer.file) return answer.file as T;
  }
  throw new Error("This file is empty.");
}

export async function addPhoto(file: File, step: Step): Promise<Photo> {
  return { ...(await send<Omit<Photo, "alt">>(file, "photo", step, file.name)), alt: "" };
}
export const addFile = async (file: File, step: Step) => (await send<{ src: string }>(file, "file", step, file.name)).src;

/** Checks that browsers can play the video, and takes one picture from it to show before it plays. */
async function firstPicture(file: File): Promise<Blob | null> {
  const video = document.createElement("video");
  const url = URL.createObjectURL(file);
  const ready = (event: string) =>
    new Promise<void>((done, fail) => {
      video.addEventListener(event, () => done(), { once: true });
      video.addEventListener("error", () => fail(new Error()), { once: true });
      setTimeout(() => fail(new Error()), 20_000);
    });
  try {
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    const loaded = ready("loadeddata");
    video.src = url;
    await loaded;
    if (!video.videoWidth) throw new Error();
  } catch {
    URL.revokeObjectURL(url);
    throw new Error("Browsers cannot play this video. Save it as MP4 (H.264) and try again.");
  }
  try {
    const moved = ready("seeked");
    video.currentTime = Math.min(1, video.duration / 2 || 0);
    await moved;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")!.drawImage(video, 0, 0);
    return await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function addVideo(file: File, step: Step): Promise<Video> {
  step(`Checking ${file.name}`);
  const picture = await firstPicture(file);
  const { src } = await send<{ src: string }>(file, "video", step, file.name);
  const poster = picture ? (await send<Photo>(picture, "photo", step, "the cover picture").catch(() => null))?.src ?? null : null;
  return { src, poster, title: "" };
}
