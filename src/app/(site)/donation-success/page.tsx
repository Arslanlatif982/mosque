import type { Metadata } from "next";
import Link from "next/link";
import Stripe from "stripe";
import { PageHead } from "@/components/blocks";
import { Share } from "@/components/share";
import { siteUrl } from "@/lib/config";
import { getContent } from "@/lib/store";

export const metadata: Metadata = { title: "Your donation", robots: { index: false } };

/** Thanks the donor only after Stripe confirms that the payment went through. */
async function paidAmount(id: unknown) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || typeof id !== "string" || !id.startsWith("cs_")) return null;
  try {
    const session = await new Stripe(key).checkout.sessions.retrieve(id);
    return session.payment_status === "paid" ? { pence: session.amount_total ?? 0, monthly: session.mode === "subscription" } : null;
  } catch (error) {
    console.error("Stripe session lookup failed:", error);
    return null;
  }
}

export default async function Page({ searchParams }: { searchParams: Promise<{ session_id?: string | string[] }> }) {
  const { appeal, general } = await getContent();
  const paid = await paidAmount((await searchParams).session_id);
  if (!paid)
    return (
      <main id="main">
        <PageHead title="We could not confirm a donation" intro={`If you have paid, Stripe will email your receipt or your bank will show the payment. For help, call ${general.phone}.`} />
        <div className="wrap page-body"><Link className="button gold" href="/donate">Go to donate</Link></div>
      </main>
    );
  const amount = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(paid.pence / 100);
  return (
    <main id="main">
      <PageHead title="JazakAllahu Khair" intro={`Thank you. We have received your ${paid.monthly ? "first monthly " : ""}donation of ${amount}.`} />
      <div className="wrap page-body">
        <h2>{appeal.shareTitle}</h2>
        <Share url={`${siteUrl()}/donate`} />
      </div>
    </main>
  );
}
