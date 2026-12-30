import { InfoPage, infoMetadata } from "@/components/info-page";

export const metadata = infoMetadata("food-programmes");

export default function Page() {
  return <InfoPage slug="food-programmes" />;
}
