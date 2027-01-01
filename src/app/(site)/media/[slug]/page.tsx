import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InfoPage, infoMetadata, postDate, Video } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import { getContent } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };

async function find({ params }: Props) {
  const { slug } = await params;
  return (await getContent()).news.items.find((p) => p.slug === slug && !p.link) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const post = await find(props);
  return infoMetadata({ title: post.title, intro: post.summary }, `/media/${post.slug}`);
}

export default async function Page(props: Props) {
  const post = await find(props);
  return (
    <InfoPage page={{ title: post.title, intro: postDate(post), body: post.body }}>
      {post.videos.map((v) => <Video key={v.src} video={v} />)}
      <Gallery images={post.photos} />
    </InfoPage>
  );
}
