import { VolunteerForm } from "@/components/enquiry-forms";
import { InfoPage, infoMetadata } from "@/components/info-page";

export const metadata = infoMetadata("official-imc-volunteering");

export default function Page() {
  return (
    <InfoPage slug="official-imc-volunteering" gallery={false}>
      <VolunteerForm />
    </InfoPage>
  );
}
