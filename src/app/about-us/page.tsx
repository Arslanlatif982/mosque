import { PeopleList } from "@/components/blocks";
import { InfoPage, infoMetadata } from "@/components/info-page";
import { values } from "@/content/pages";
import { site } from "@/content/site";

export const metadata = infoMetadata("about-us");

export default function Page() {
  return (
    <InfoPage slug="about-us">
      <section>
        <h2>Foundation and management team</h2>
        <PeopleList names={site.team} />
      </section>
      <section>
        <h2>Our values</h2>
        <p className="lead">We want the centre to be a warm, inclusive place for worship, supported by caring and professional people who serve the community.</p>
        <dl className="values">
          {values.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
        </dl>
      </section>
    </InfoPage>
  );
}
