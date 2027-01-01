import { AppealBand, infoMetadata, NewsList, PageHead, Video } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import { getContent } from "@/lib/store";

export const generateMetadata = async () => ({ ...infoMetadata((await getContent()).media, "/media"), title: "Media and community news" });

export default async function Page() {
  const { media, news } = await getContent();
  return (
    <main id="main">
      <PageHead title={media.title} intro={media.intro} />
      <div className="wrap page-body">
        <section className="news three"><NewsList posts={news.items} /></section>
        {media.videos.map((v) => <Video key={v.src} video={v} />)}
        {media.photos.length > 0 && (
          <section>
            <h2>{media.photosTitle}</h2>
            <Gallery images={media.photos} />
          </section>
        )}
      </div>
      <AppealBand />
    </main>
  );
}
