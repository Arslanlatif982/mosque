import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Arcade } from "@/components/arches";
import { Markdown, NewsList, Progress, ServiceList } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import { TodayPrayers } from "@/components/prayer-times";
import { londonNow } from "@/lib/prayer";
import { getTimetable } from "@/lib/timetable";
import { QuickGive } from "@/components/quick-give";
import { getContent } from "@/lib/store";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const today = londonNow().date;
  const { appeal, general, home, news, prayer, services } = await getContent();
  const days = (await getTimetable(prayer.timetable)).filter((d) => d.date >= today).slice(0, 3);
  const exterior = appeal.exterior;
  return (
    <main id="main">
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-text">
            <h1>{appeal.heading}</h1>
            <p>{appeal.intro}</p>
            <Progress cause={appeal.future} />
          </div>
          <Arcade images={home.arches} />
          <QuickGive amounts={appeal.amounts} initial={appeal.defaultAmount} />
        </div>
      </section>

      <section className="visit" aria-label="Prayer and visiting">
        <div className="wrap">
          <TodayPrayers days={days} />
          <p>{home.visit} {general.address}</p>
          <div>
            <Link href="/prayer-times">Prayer times</Link>
            <a href={general.map} target="_blank" rel="noreferrer">Get directions</a>
          </div>
        </div>
      </section>

      {exterior && (
        <section className="wrap section building">
          <Image src={exterior.src} alt={exterior.alt} width={exterior.width} height={exterior.height} sizes="(max-width: 860px) 100vw, 760px" />
          <div>
            <h2>{home.buildingTitle}</h2>
            <p>{appeal.designsText}</p>
            <Link href="/future-mosque">See all the designs</Link>
          </div>
        </section>
      )}

      <section className="wrap split section">
        <div>
          <h2>{home.welcomeTitle}</h2>
          <Markdown>{home.welcomeText}</Markdown>
          <Link href="/about-us">Read our story</Link>
        </div>
        {home.welcomePhoto && <Image src={home.welcomePhoto.src} alt={home.welcomePhoto.alt} width={home.welcomePhoto.width} height={home.welcomePhoto.height} sizes="(max-width: 860px) 100vw, 560px" />}
      </section>

      <section className="section tint">
        <div className="wrap">
          <h2>{home.servicesTitle}</h2>
          <ServiceList items={services.items} Heading="h3" />
        </div>
      </section>

      <section className="wrap section news three"><NewsList posts={news.items.slice(0, 3)} /></section>

      <section className="wrap section">
        <h2>{home.picturesTitle}</h2>
        <Gallery images={home.pictures} />
        <p><Link href="/media">See more photos and videos</Link></p>
      </section>
    </main>
  );
}
