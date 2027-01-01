import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink, InfoPage, infoMetadata, Video } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import { getContent } from "@/lib/store";

type Props = { params: Promise<{ slug: string[] }> };

/** Pages from "Other pages" in the panel. */
async function find({ params }: Props) {
  const { slug } = await params;
  const page = slug.length === 1 && (await getContent()).pages.items.find((p) => p.slug === slug[0]);
  return page || notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await find(props);
  return infoMetadata(page, `/${page.slug}`);
}

export default async function Page(props: Props) {
  const page = await find(props);
  return (
    <InfoPage page={page} appeal={page.appeal}>
      {page.videos.map((v) => <Video key={v.src} video={v} />)}
      {page.button.label && page.button.link && <ButtonLink {...page.button} />}
      <Gallery images={page.photos} />
    </InfoPage>
  );
}
