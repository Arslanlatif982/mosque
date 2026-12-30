// Downloads the centre's photographs into public/media and records their sizes in
// src/content/media.json, so the site does not depend on the old WordPress uploads.
// Run with: npm run media
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const sources = JSON.parse(await readFile("scripts/media-sources.json", "utf8"));
const media = JSON.parse(await readFile("src/content/media.json", "utf8").catch(() => "{}"));
const failed = [];

for (const [page, urls] of Object.entries(sources)) {
  await mkdir(`public/media/${page}`, { recursive: true });
  media[page] = [];
  for (const [i, url] of urls.entries()) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const file = `/media/${page}/${String(i + 1).padStart(2, "0")}.webp`;
      const { width, height } = await sharp(Buffer.from(await res.arrayBuffer()))
        .rotate()
        .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(`public${file}`);
      media[page].push({ src: file, width, height });
    } catch (error) {
      failed.push(`${url}: ${error.message}`);
    }
  }
}
await writeFile("src/content/media.json", JSON.stringify(media, null, 2) + "\n");
console.log(Object.entries(media).map(([k, v]) => `${k}: ${v.length}`).join("\n"));
if (failed.length) {
  console.error("Failed:\n" + failed.join("\n"));
  process.exitCode = 1;
}
