import { InfoPage, infoMetadata } from "@/components/blocks";
import { VolunteerForm } from "@/components/enquiry-forms";
import { getContent } from "@/lib/store";

export const generateMetadata = async () => infoMetadata((await getContent()).volunteer, "/official-imc-volunteering");

export default async function Page() {
  const { volunteer } = await getContent();
  return (
    <InfoPage page={volunteer}>
      <VolunteerForm areas={volunteer.areas} consents={volunteer.consents} policy={volunteer.policy} />
    </InfoPage>
  );
}
