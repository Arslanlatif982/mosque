import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/blocks";

export const metadata: Metadata = { title: "Donation cancelled", robots: { index: false } };

export default function Page() {
  return (
    <main id="main">
      <PageHead title="Donation cancelled" intro="No payment has been taken. You can return to your donation whenever you are ready." />
      <div className="wrap page-body"><Link className="button gold" href="/donate">Return to donate</Link></div>
    </main>
  );
}
