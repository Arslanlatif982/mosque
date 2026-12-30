import type { Metadata } from "next";
import { ContactDetails, PageHead } from "@/components/blocks";
import { ContactForm } from "@/components/enquiry-forms";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default function Page() {
  return (
    <main id="main">
      <PageHead title="Reach out and connect" />
      <div className="wrap page-body contact">
        <ContactDetails />
        <ContactForm />
        <iframe
          title="Map of Inverclyde Muslim Centre, 9 Laird Street, Greenock"
          loading="lazy"
          referrerPolicy="no-referrer"
          src="https://maps.google.com/maps?q=9%20Laird%20Street%20Greenock%20PA15%201LB&output=embed"
        />
      </div>
    </main>
  );
}
