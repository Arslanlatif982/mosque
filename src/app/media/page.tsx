import type { Metadata } from "next";
import Link from "next/link";
import { AppealBand, PageHead, Video } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import { burialStory, ramadanUpdate } from "@/content/pages";
import { photos, site } from "@/content/site";

export const metadata: Metadata = { title: "Media and community news", alternates: { canonical: "/media" } };

export default function Page() {
  return (
    <main id="main">
      <PageHead title="Media" intro="Our role is to connect people, share stories that matter, and ensure every voice in our community is heard." />
      <div className="wrap page-body">
        <section className="news three">
          <article>
            <h2>{burialStory.title}</h2>
            <p>{burialStory.summary}</p>
            <Link href="/muslim-burial-area">{burialStory.link}</Link>
          </article>
          <article>
            <h2>{ramadanUpdate.title}</h2>
            <p>{ramadanUpdate.summary}</p>
            <Link href="/media/ramadan-update">Read the Ramadan update</Link>
          </article>
          <article>
            <h2>Working with local authorities</h2>
            <p>Building connections across our community.</p>
            <Link href="/local-authorities">See how we work together</Link>
          </article>
        </section>
        <Video src={site.ramadanVideo} title="2026 Ramadan update" />
        <section>
          <h2>Photo gallery</h2>
          <Gallery images={photos("media")} />
        </section>
      </div>
      <AppealBand />
    </main>
  );
}
