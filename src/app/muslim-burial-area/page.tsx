import Image from "next/image";
import { Gallery } from "@/components/gallery";
import { Prose } from "@/components/blocks";
import { InfoPage, infoMetadata } from "@/components/info-page";
import { burialStory, funeral } from "@/content/pages";
import { photos } from "@/content/site";

export const metadata = infoMetadata("muslim-burial-area");

const moments = (videos: readonly (readonly [string, string])[]) =>
  videos.map(([file, caption]) => (
    <figure key={file}>
      <video controls playsInline preload="none" poster={`/media/dr-zaki-funeral/${file}.webp`} aria-label={caption}>
        <source src={`/media/dr-zaki-funeral/${file}.mp4`} type="video/mp4" />
      </video>
      <figcaption>{caption}</figcaption>
    </figure>
  ));

export default function Page() {
  const [flowers, ...meal] = photos("dr-zaki-funeral");
  const photo = photos("muslim-burial-area")[0];
  return (
    <InfoPage slug="muslim-burial-area" gallery={false}>
      <section className="split community-news">
        {photo && (
          <figure>
            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 860px) 100vw, 560px" />
            <figcaption>{burialStory.photoCaption}</figcaption>
          </figure>
        )}
        <figure>
          <blockquote>{burialStory.message}</blockquote>
          <figcaption>{burialStory.messageFrom}</figcaption>
        </figure>
      </section>
      <section className="life">
        <div className="memorial">
          <div className="arch">
            <Image src={burialStory.portrait} alt={`${burialStory.name} in an armchair, holding a book`} fill unoptimized />
          </div>
          <p lang="ar" dir="rtl">إنا لله وإنا إليه راجعون</p>
          <p>{burialStory.name}</p>
          <p>{burialStory.years}</p>
        </div>
        <div>
          <h2>The first person laid to rest here</h2>
          <Prose>{burialStory.life}</Prose>
          <p className="fine">
            Sources:{" "}
            {burialStory.sources.map(([name, url], i) => (
              <span key={url}>{i > 0 && "; "}<a href={url}>{name}</a></span>
            ))}
          </p>
        </div>
      </section>
      <section className="funeral">
        <h2>{funeral.title}</h2>
        <p>{funeral.cemetery}</p>
        <div className="moments">
          {moments(funeral.cemeteryVideos)}
          {flowers && (
            <figure>
              <Gallery images={[{ ...flowers, alt: funeral.flowersPhoto }]} variant="tall" />
              <figcaption>{funeral.flowersPhoto}</figcaption>
            </figure>
          )}
        </div>
        <h3>{funeral.centreTitle}</h3>
        <p>{funeral.centre}</p>
        <div className="moments">{moments(funeral.centreVideos)}</div>
        <Gallery images={meal} />
      </section>
    </InfoPage>
  );
}
