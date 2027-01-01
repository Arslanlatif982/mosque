import type { MetadataRoute } from "next";
import { sitePages } from "@/content/schema";
import { siteUrl } from "@/lib/config";
import { getContent } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitePages(await getContent()).map((p) => ({ url: `${siteUrl()}${p.path}` }));
}
