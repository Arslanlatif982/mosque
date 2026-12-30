import { InfoPage, infoMetadata } from "@/components/info-page";
import { site } from "@/content/site";

export const metadata = infoMetadata("community-program");

export default function Page() {
  return (
    <InfoPage slug="community-program">
      <a className="button primary" href={site.whatsapp} target="_blank" rel="noreferrer">Join us on WhatsApp</a>
    </InfoPage>
  );
}
