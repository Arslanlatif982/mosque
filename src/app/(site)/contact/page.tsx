import type { Metadata } from "next";
import { ContactDetails, PageHead } from "@/components/blocks";
import { ContactForm } from "@/components/enquiry-forms";
import { getContent } from "@/lib/store";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default async function Page() {
  const { contact, general } = await getContent();
  return (
    <main id="main">
      <PageHead title={contact.title} />
      <div className="wrap page-body contact">
        <ContactDetails />
        <ContactForm title={contact.formTitle} />
        <iframe
          title={`Map of ${general.name}, ${general.address}`}
          loading="lazy"
          referrerPolicy="no-referrer"
          src={`https://maps.google.com/maps?q=${encodeURIComponent(general.address)}&output=embed`}
        />
      </div>
    </main>
  );
}
