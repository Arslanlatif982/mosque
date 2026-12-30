import Image from "next/image";
import { Gallery } from "@/components/gallery";
import { InfoPage, infoMetadata } from "@/components/info-page";
import { photos } from "@/content/site";

export const metadata = infoMetadata("future-mosque");

export default function Page() {
  const exterior = photos("future-mosque")[0];
  return (
    <InfoPage slug="future-mosque" gallery={false}>
      {exterior && (
        <Image className="exterior" src={exterior.src} alt="3D design of the new Inverclyde Muslim Centre entrance" width={exterior.width} height={exterior.height} sizes="(max-width: 1220px) 100vw, 1024px" priority />
      )}
      <section>
        <h2>Inside the new building</h2>
        <Gallery images={photos("new-building")} variant="designs" />
      </section>
    </InfoPage>
  );
}
