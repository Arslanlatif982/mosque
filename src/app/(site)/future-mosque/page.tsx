import Image from "next/image";
import { InfoPage, infoMetadata } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import { getContent } from "@/lib/store";

export const generateMetadata = async () => infoMetadata((await getContent()).future, "/future-mosque");

export default async function Page() {
  const { future, appeal } = await getContent();
  const exterior = appeal.exterior;
  return (
    <InfoPage page={future}>
      {exterior && (
        <Image className="exterior" src={exterior.src} alt={exterior.alt} width={exterior.width} height={exterior.height} sizes="(max-width: 1220px) 100vw, 1024px" priority />
      )}
      <section>
        <h2>{future.insideTitle}</h2>
        <Gallery images={appeal.designs} variant="designs" />
      </section>
    </InfoPage>
  );
}
