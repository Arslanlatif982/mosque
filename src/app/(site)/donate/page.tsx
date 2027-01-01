import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Markdown, phoneHref, Progress, SmartLink, Video } from "@/components/blocks";
import { DonationForm } from "@/components/donation-form";
import { Gallery } from "@/components/gallery";
import { Share } from "@/components/share";
import { donationsOpen, siteUrl } from "@/lib/config";
import { getContent } from "@/lib/store";

export const generateMetadata = async (): Promise<Metadata> => ({
  title: "Donate to the new building",
  description: (await getContent()).appeal.intro,
  alternates: { canonical: "/donate" },
});

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const { appeal, general } = await getContent();
  const { bank, exterior } = appeal;
  const open = donationsOpen();
  const amount = typeof query.amount === "string" ? query.amount : String(appeal.defaultAmount);
  const cause = query.cause === "general" ? "general" : "future";
  return (
    <main id="main">
      <section className="give-hero">
        <div className="wrap give-grid">
          <div className="give-text">
            <h1>{appeal.heading}</h1>
            <p>{appeal.intro}</p>
            <Progress cause={appeal.future} />
            {exterior && <Image src={exterior.src} alt={exterior.alt} width={exterior.width} height={exterior.height} sizes="600px" />}
          </div>
          <DonationForm appeal={{ amounts: appeal.amounts, future: appeal.future.title, general: appeal.general.title }} email={general.email} phone={general.phone} phoneLink={phoneHref(general.phone)} key={`${amount}-${cause}`} open={open} initialAmount={amount} initialCause={cause} />
        </div>
      </section>
      <div className="wrap page-body">
        {appeal.video && <Video video={appeal.video} />}
        <section>
          <h2>{appeal.designsTitle}</h2>
          <p className="lead">{appeal.designsText}</p>
          <Gallery images={appeal.designs} variant="designs" />
        </section>
        <section className="news">
          <article>
            <h2>{appeal.generalTitle}</h2>
            <p>{appeal.generalText}</p>
            <Link href="/donate?cause=general#give">Give to the {appeal.general.title}</Link>
          </article>
          <article>
            <h2>{appeal.achievedTitle}</h2>
            <p>{appeal.achievedText}</p>
            <SmartLink link={appeal.achievedLink}>{appeal.achievedLabel}</SmartLink>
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
            {bank.bank && bank.accountName && bank.accountNumber && bank.sortCode ? (
              <p>Yes. {bank.bank}, account name {bank.accountName}, account number {bank.accountNumber}, sort code {bank.sortCode}.</p>
            ) : (
              <p>Please call <a href={phoneHref(general.phone)}>{general.phone}</a> or email <a href={`mailto:${general.email}`}>{general.email}</a> for the centre’s bank details.</p>
            )}
          </details>
          <details>
            <summary>Can I remain anonymous?</summary>
            <p>Yes. {open ? "Tick “Keep my name private” on the form. The payment provider still needs your details to process the payment." : "Tell us when you get in touch and we will keep your name private."}</p>
          </details>
          {appeal.questions.map((q, i) => (
            <details key={i}>
              <summary>{q.title}</summary>
              <Markdown>{q.answer}</Markdown>
            </details>
          ))}
        </section>
        <section>
          <h2>{appeal.shareTitle}</h2>
          <Share url={`${siteUrl()}/donate`} />
        </section>
      </div>
    </main>
  );
}
