import { AppealBand, infoMetadata, PageHead, Prose, ServiceList } from "@/components/blocks";
import { getContent } from "@/lib/store";

export const generateMetadata = async () => infoMetadata((await getContent()).services, "/services");

export default async function Page() {
  const { services } = await getContent();
  return (
    <main id="main">
      <PageHead title={services.title} intro={services.intro} />
      <div className="wrap page-body">
        <ServiceList items={services.items} Heading="h2" />
        <Prose>{services.body}</Prose>
      </div>
      <AppealBand />
    </main>
  );
}
