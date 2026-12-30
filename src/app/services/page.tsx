import Image from "next/image";
import Link from "next/link";
import { AppealBand, PageHead, Prose } from "@/components/blocks";
import { infoMetadata } from "@/components/info-page";
import { pages } from "@/content/pages";
import { services } from "@/content/site";

export const metadata = infoMetadata("services");

export default function Page() {
  const page = pages.services!;
  return (
    <main id="main">
      <PageHead title={page.title} intro={page.intro} />
      <div className="wrap page-body">
        <ul className="services">
          {services.map((s) => (
            <li key={s.path}>
              {s.photo && <Image src={s.photo.src} alt="" width={s.photo.width} height={s.photo.height} sizes="(max-width: 640px) 100vw, 380px" />}
              <h2><Link href={s.path}>{s.title}</Link></h2>
              <p>{s.description}</p>
            </li>
          ))}
        </ul>
        <Prose>{page.body}</Prose>
      </div>
      <AppealBand />
    </main>
  );
}
