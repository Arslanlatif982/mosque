import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Arcade } from "@/components/arches";
import { Progress } from "@/components/blocks";
import { Gallery } from "@/components/gallery";
import { TodayPrayers } from "@/components/prayer-times";
import { londonNow } from "@/lib/prayer";
import { getTimetable } from "@/lib/timetable";
import { QuickGive } from "@/components/quick-give";
import { burialStory, ramadanUpdate } from "@/content/pages";
import { appeal, photos, services, site } from "@/content/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export const revalidate = 3600;

export default async function Home() {
  const today = londonNow().date;
  const days = (await getTimetable()).filter((d) => d.date >= today).slice(0, 3);
  const designs = photos("new-building");
  const exterior = photos("future-mosque")[0];
  const group = photos("about-us")[1];
  return (
    <main id="main">
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-text">
            <h1>{appeal.heading}</h1>
            <p>{appeal.intro}</p>
            <Progress cause={appeal.causes[0]!} />
          </div>
          <Arcade images={[designs[4], designs[0], designs[3]].filter((p) => p !== undefined)} />
          <QuickGive />
        </div>
      </section>

      <section className="visit" aria-label="Prayer and visiting">
        <div className="wrap">
          <TodayPrayers days={days} />
          <p>Five daily prayers and Friday Jumu’ah at {site.address}</p>
          <div>
            <Link href="/prayer-times">Prayer times</Link>
            <a href={site.map} target="_blank" rel="noreferrer">Get directions</a>
          </div>
        </div>
      </section>

      {exterior && (
        <section className="wrap section building">
          <Image src={exterior.src} alt="3D design of the new Inverclyde Muslim Centre, with its name and a domed crescent above the entrance" width={exterior.width} height={exterior.height} sizes="(max-width: 860px) 100vw, 760px" />
          <div>
            <h2>The building your gift will help create</h2>
            <p>{appeal.designs}</p>
            <Link href="/future-mosque">See all the designs</Link>
          </div>
        </section>
      )}

      <section className="wrap split section">
        <div>
          <h2>Where faith flourishes and hearts find home</h2>
          <p>IMC is a place of worship for Muslims and a hub for the local community. The Centre serves as a welcoming space that brings people together through faith, learning, and service.</p>
          <p>The centre is run entirely by volunteers, and its doors are open to all.</p>
          <Link href="/about-us">Read our story</Link>
        </div>
        {group && <Image src={group.src} alt={group.alt} width={group.width} height={group.height} sizes="(max-width: 860px) 100vw, 560px" />}
      </section>

      <section className="section tint">
        <div className="wrap">
          <h2>What your centre does</h2>
          <ul className="services">
            {services.map((s) => (
              <li key={s.path}>
                {s.photo && <Image src={s.photo.src} alt="" width={s.photo.width} height={s.photo.height} sizes="(max-width: 640px) 100vw, 380px" />}
                <h3><Link href={s.path}>{s.title}</Link></h3>
                <p>{s.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap section news three">
        <article>
          <h2>{burialStory.title}</h2>
          <p>{burialStory.summary}</p>
          <Link href="/muslim-burial-area">{burialStory.link}</Link>
        </article>
        <article>
          <h2>{ramadanUpdate.title}</h2>
          <p>{ramadanUpdate.summary}</p>
          <Link href="/media/ramadan-update">Read the Ramadan update</Link>
        </article>
        <article>
          <h2>Working with local authorities</h2>
          <p>Inverclyde Muslim Centre is proud to work closely with our local authorities, including the council, councillors, MSPs, MPs, and the police.</p>
          <Link href="/local-authorities">See how we work together</Link>
        </article>
      </section>

      <section className="wrap section">
        <h2>Our community in pictures</h2>
        <Gallery images={photos("islamic-festival").slice(0, 6)} />
        <p><Link href="/media">See more photos and videos</Link></p>
      </section>
    </main>
  );
}
