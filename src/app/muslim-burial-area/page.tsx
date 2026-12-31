import { Prose } from "@/components/blocks";
import { InfoPage, infoMetadata } from "@/components/info-page";
import { burialStory } from "@/content/pages";

export const metadata = infoMetadata("muslim-burial-area");

export default function Page() {
  return (
    <InfoPage slug="muslim-burial-area" gallery={false}>
      <section className="life">
        <div className="arch">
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
