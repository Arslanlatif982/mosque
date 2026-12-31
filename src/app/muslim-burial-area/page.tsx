import Image from "next/image";
import { Prose } from "@/components/blocks";
import { InfoPage, infoMetadata } from "@/components/info-page";
import { burialStory } from "@/content/pages";
import { photos } from "@/content/site";

export const metadata = infoMetadata("muslim-burial-area");

export default function Page() {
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
    </InfoPage>
  );
}
