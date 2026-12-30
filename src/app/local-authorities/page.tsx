import { InfoPage, infoMetadata } from "@/components/info-page";

export const metadata = infoMetadata("local-authorities");

export default function Page() {
  return <InfoPage slug="local-authorities" />;
}
