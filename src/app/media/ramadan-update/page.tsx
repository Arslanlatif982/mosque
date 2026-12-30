import type { Metadata } from "next";
import { AppealBand, PageHead, Prose, Video } from "@/components/blocks";
import { ramadanUpdate } from "@/content/pages";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: ramadanUpdate.title,
  description: ramadanUpdate.summary,
  alternates: { canonical: "/media/ramadan-update" },
};

export default function Page() {
  return (
    <main id="main">
      <PageHead title={ramadanUpdate.title} />
      <div className="wrap page-body">
        <Prose>{ramadanUpdate.body}</Prose>
        <Video src={site.ramadanVideo} title={ramadanUpdate.title} />
      </div>
      <AppealBand />
    </main>
  );
}
