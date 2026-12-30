import type { MetadataRoute } from "next";
import { pages } from "@/content/pages";
import { siteUrl } from "@/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["", "donate", "prayer-times", "media", "media/ramadan-update", "contact", ...Object.keys(pages)];
  return paths.map((p) => ({ url: `${siteUrl()}/${p}` }));
}
