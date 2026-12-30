import { Video } from "@/components/blocks";
import { InfoPage, infoMetadata } from "@/components/info-page";
import { site } from "@/content/site";

export const metadata = infoMetadata("children-classes");

export default function Page() {
  return (
    <InfoPage slug="children-classes">
      <Video src={site.imamVideo} title="Imam Bilal and children’s learning" />
    </InfoPage>
  );
}
