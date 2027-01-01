import { InfoPage, infoMetadata, Markdown, PeopleList, ServiceList } from "@/components/blocks";
import { getContent } from "@/lib/store";

export const generateMetadata = async () => infoMetadata((await getContent()).mosque, "/mosque");

export default async function Page() {
  const { mosque, people } = await getContent();
  return (
    <InfoPage page={mosque}>
      <ServiceList items={mosque.tiles} Heading="h2" />
      <section className="prose">
        <h2>{mosque.peopleTitle}</h2>
        <Markdown>{mosque.peopleText}</Markdown>
      </section>
      <PeopleList people={people.items.filter((p) => p.mosque)} />
    </InfoPage>
  );
}
