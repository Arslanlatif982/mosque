import Image from "next/image";
import { InfoPage, infoMetadata, Prose } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import type { Content } from "@/content/schema";
import { getContent } from "@/lib/store";

export const generateMetadata = async () => infoMetadata((await getContent()).burial, "/muslim-burial-area");

function Moments({ items }: { items: Content["burial"]["funeralItems"] }) {
  if (!items.length) return null;
  return (
    <div className="moments">
      {items.map(({ video, photo, caption }, i) => (
        <figure key={i}>
          {video ? (
            <video controls playsInline preload={video.poster ? "none" : "metadata"} poster={video.poster ?? undefined} aria-label={caption} src={video.src} />
          ) : (
            photo && <Gallery images={[photo]} variant="tall" />
          )}
          <figcaption>{caption}</figcaption>
        </figure>
      ))}
    </div>
  );
}

export default async function Page() {
  const { burial } = await getContent();
  const { photo, portrait } = burial;
  return (
    <InfoPage page={burial}>
      <section className="split community-news">
        {photo && (
          <figure>
            <Image src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} sizes="(max-width: 860px) 100vw, 560px" />
            <figcaption>{burial.photoCaption}</figcaption>
          </figure>
        )}
        <figure>
          <blockquote>{burial.message}</blockquote>
          <figcaption>{burial.messageFrom}</figcaption>
        </figure>
      </section>
      <section className="life">
        <div className="memorial">
          {portrait && <div className="arch"><Image src={portrait.src} alt={portrait.alt} fill unoptimized /></div>}
          {burial.arabic && <p lang="ar" dir="rtl">{burial.arabic}</p>}
          <p>{burial.name}</p>
          <p>{burial.years}</p>
        </div>
        <div>
          <h2>{burial.lifeTitle}</h2>
          <Prose>{burial.life}</Prose>
          {burial.sources.length > 0 && <p className="fine">
            Sources:{" "}
            {burial.sources.map((s, i) => (
              <span key={i}>{i > 0 && "; "}<a href={s.link}>{s.title}</a></span>
            ))}
          </p>}
        </div>
      </section>
      <section className="funeral">
        <h2>{burial.funeralTitle}</h2>
        <p>{burial.funeralText}</p>
        <Moments items={burial.funeralItems} />
        <h3>{burial.centreTitle}</h3>
        <p>{burial.centreText}</p>
        <Moments items={burial.centreItems} />
        <Gallery images={burial.centrePhotos} />
      </section>
    </InfoPage>
  );
}
