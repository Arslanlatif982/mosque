import { InfoPage, infoMetadata } from "@/components/info-page";

export const metadata = infoMetadata("old-building");

export default function Page() {
  return <InfoPage slug="old-building" />;
}
