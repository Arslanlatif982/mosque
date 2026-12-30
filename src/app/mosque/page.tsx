import Image from "next/image";
import Link from "next/link";
import { PeopleList } from "@/components/blocks";
import { InfoPage, infoMetadata } from "@/components/info-page";
import { photos, site } from "@/content/site";

export const metadata = infoMetadata("mosque");

export default function Page() {
  const [current, , old] = photos("mosque");
  const future = photos("future-mosque")[0];
  return (
    <InfoPage slug="mosque" gallery={false}>
      <ul className="services">
        {[
          { title: "Current mosque", path: "/current-mosque", photo: current },
          { title: "Future mosque", path: "/future-mosque", photo: future },
          { title: "Old building", path: "/old-building", photo: old },
        ].map((x) => (
          <li key={x.path}>
            {x.photo && <Image src={x.photo.src} alt="" width={x.photo.width} height={x.photo.height} sizes="(max-width: 640px) 100vw, 380px" />}
            <h2><Link href={x.path}>{x.title}</Link></h2>
          </li>
        ))}
      </ul>
      <section className="prose">
        <h2>Collaborators in the mosque</h2>
        <p>Whether you’re seeking information about our services, interested in volunteering, or just want to say hello, we’re only a message away. <Link href="/contact">Contact us</Link> and let’s start a conversation.</p>
      </section>
      <PeopleList names={site.collaborators} />
    </InfoPage>
  );
}
