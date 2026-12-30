import { InfoPage, infoMetadata } from "@/components/info-page";

export const metadata = infoMetadata("current-mosque");

export default function Page() {
  return <InfoPage slug="current-mosque" />;
}
