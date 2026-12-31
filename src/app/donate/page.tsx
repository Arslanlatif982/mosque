import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Progress, Video } from "@/components/blocks";
import { DonationForm } from "@/components/donation-form";
import { Gallery } from "@/components/gallery";
import { Share } from "@/components/share";
import { burialStory } from "@/content/pages";
import { appeal, photos, site } from "@/content/site";
import { donationsOpen, siteUrl } from "@/lib/config";

export const metadata: Metadata = {
  title: "Donate to the new building",
  description: appeal.intro,
  alternates: { canonical: "/donate" },
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const open = donationsOpen();
  const amount = typeof query.amount === "string" ? query.amount : String(appeal.defaultAmount);
  const cause = query.cause === "general" ? "general" : "future";
  const exterior = photos("future-mosque")[0];
  return (
    <main id="main">
      <section className="give-hero">
        <div className="wrap give-grid">
          <div className="give-text">
            <h1>{appeal.heading}</h1>
            <p>{appeal.intro}</p>
            <Progress cause={appeal.causes[0]!} />
            {exterior && <Image src={exterior.src} alt="3D design of the new Inverclyde Muslim Centre entrance" width={exterior.width} height={exterior.height} sizes="600px" />}
          </div>
          <DonationForm key={`${amount}-${cause}`} open={open} initialAmount={amount} initialCause={cause} />
        </div>
      </section>
      <div className="wrap page-body">
        {appeal.video && <Video src={appeal.video} poster={appeal.videoPoster} title="New building appeal" />}
        <section>
          <h2>What you are helping to build</h2>
          <p className="lead">{appeal.designs}</p>
          <Gallery images={photos("new-building")} variant="designs" />
        </section>
        <section className="news">
          <article>
            <h2>Give to the mosque’s daily running</h2>
            <p>The General Mosque Fund supports the mosque and the community it serves.</p>
            <Link href="/donate?cause=general#give">Give to the General Mosque Fund</Link>
          </article>
          <article>
            <h2>What we have achieved together</h2>
            <p>Our appeal for a graveyard space has succeeded. {burialStory.summary}</p>
            <Link href="/muslim-burial-area">{burialStory.link}</Link>
          </article>
        </section>
        <section className="questions">
          <h2>Questions about giving</h2>
          <details>
            <summary>Can I donate monthly?</summary>
            <p>{open ? "Yes. Choose Monthly on the form above. To change or stop your monthly gift, contact the centre." : "Yes. Tell us when you email or call, and we will arrange it with you."}</p>
          </details>
          <details>
            <summary>Can I donate by bank transfer?</summary>
            {appeal.bank ? (
              <p>Yes. {appeal.bank.bank}, account name {appeal.bank.accountName}, account number {appeal.bank.accountNumber}, sort code {appeal.bank.sortCode}.</p>
            ) : (
              <p>Please call <a href={site.phoneHref}>{site.phone}</a> or email <a href={`mailto:${site.email}`}>{site.email}</a> for the centre’s bank details.</p>
            )}
          </details>
          <details>
            <summary>Can I remain anonymous?</summary>
            <p>Yes. {open ? "Tick “Keep my name private” on the form. The payment provider still needs your details to process the payment." : "Tell us when you get in touch and we will keep your name private."}</p>
          </details>
        </section>
        <section>
          <h2>Share the appeal</h2>
          <Share url={`${siteUrl()}/donate`} />
        </section>
      </div>
    </main>
  );
}
