import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppealBand, PageHead, Prose } from "./blocks";
import { Gallery } from "./gallery";
import { pages } from "@/content/pages";
import { photos } from "@/content/site";

export function infoMetadata(slug: string): Metadata {
  const page = pages[slug]!;
  return {
    title: page.title,
    ...(page.intro ? { description: page.intro } : {}),
    alternates: { canonical: `/${slug}` },
  };
}

/** Standard page: heading, wording, anything extra, photo gallery, then the appeal. */
export function InfoPage({ slug, children, gallery = true }: { slug: string; children?: ReactNode; gallery?: boolean }) {
  const page = pages[slug]!;
  return (
    <main id="main">
      <PageHead title={page.title} intro={page.intro} />
      <div className="wrap page-body">
        <Prose>{page.body}</Prose>
        {children}
        {gallery && <Gallery images={photos(slug)} />}
      </div>
      <AppealBand />
    </main>
  );
}
