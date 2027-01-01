import { InfoPage, infoMetadata, PeopleList } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import { getContent } from "@/lib/store";

export const generateMetadata = async () => infoMetadata((await getContent()).about, "/about-us");

export default async function Page() {
  const { about, people } = await getContent();
  return (
    <InfoPage page={about}>
      <section>
        <h2>{about.teamTitle}</h2>
        <PeopleList people={people.items.filter((p) => p.team)} />
      </section>
      <section>
        <h2>{about.valuesTitle}</h2>
        <p className="lead">{about.valuesText}</p>
        <dl className="values">
          {about.values.map((v, i) => <div key={i}><dt>{v.title}</dt><dd>{v.text}</dd></div>)}
        </dl>
      </section>
      <Gallery images={about.photos} />
    </InfoPage>
  );
}
