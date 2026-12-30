import { InfoPage, infoMetadata } from "@/components/info-page";

export const metadata = infoMetadata("privacy-policy");

export default function Page() {
  return <InfoPage slug="privacy-policy" gallery={false} />;
}
