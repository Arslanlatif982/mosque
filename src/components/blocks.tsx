import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import { postPath, type Content, type Post, type Video as VideoFile } from "@/content/schema";
import { getContent } from "@/lib/store";

export const phoneHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "").replace(/^0/, "+44")}`;

/** A link to a page here, or to another website. */
export function SmartLink({ link, className, children }: { link: string; className?: string; children: ReactNode }) {
  if (link.startsWith("/")) return <Link href={link} className={className}>{children}</Link>;
  return <a href={link} className={className} {...(link.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{children}</a>;
}
export const ButtonLink = ({ link, label }: { link: string; label: string }) => <SmartLink link={link} className="button primary">{label}</SmartLink>;

export function PageHead({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="page-head">
      <div className="wrap">
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
      </div>
    </div>
  );
}

const markdownParts = {
  a: ({ href = "", children }: { href?: string; children?: ReactNode }) =>
    href.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href}>{children}</a>,
};
export const Markdown = ({ children }: { children: string }) => <ReactMarkdown components={markdownParts}>{children}</ReactMarkdown>;
export function Prose({ children }: { children: string }) {
  return children ? <div className="prose"><Markdown>{children}</Markdown></div> : null;
}

export function infoMetadata(page: { title: string; intro?: string }, path: string): Metadata {
  return { title: page.title, ...(page.intro ? { description: page.intro } : {}), alternates: { canonical: path } };
}

/** Standard page: heading, wording, anything extra, then the appeal. */
export function InfoPage({ page, children, appeal = true }: { page: { title: string; intro?: string; body: string }; children?: ReactNode; appeal?: boolean }) {
  return (
    <main id="main">
      <PageHead title={page.title} intro={page.intro} />
      <div className="wrap page-body">
        <Prose>{page.body}</Prose>
        {children}
      </div>
      {appeal && <AppealBand />}
    </main>
  );
}

export function Video({ video }: { video: VideoFile }) {
  return (
    <figure className="video">
      <video controls preload={video.poster ? "none" : "metadata"} playsInline src={video.src} poster={video.poster ?? undefined} aria-label={video.title} />
      {video.title && <figcaption>{video.title}</figcaption>}
    </figure>
  );
}

/** Shows only once the centre has confirmed both figures. */
export function Progress({ cause }: { cause: Content["appeal"]["future"] }) {
  if (cause.raised === null || !cause.target) return null;
  const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
  return (
    <div className="progress">
      <progress value={Math.min(cause.raised, cause.target)} max={cause.target} aria-label={`${cause.title} progress`} />
      <p><strong>{pounds(cause.raised)}</strong> raised of {pounds(cause.target)}</p>
    </div>
  );
}

export async function AppealBand() {
  const { appeal } = await getContent();
  return (
    <aside className="appeal-band">
      <div className="wrap">
        <div>
          <h2>{appeal.heading}</h2>
          <p>{appeal.intro}</p>
        </div>
        <Link href="/donate" className="button gold">{appeal.button}</Link>
      </div>
    </aside>
  );
}

export const postDate = (p: Post) =>
  p.date ? new Date(`${p.date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";

export function NewsList({ posts }: { posts: Post[] }) {
  return posts.map((p) => (
    <article key={p.slug}>
      <h2>{p.title}</h2>
      {p.date && <p className="fine">{postDate(p)}</p>}
      <p>{p.summary}</p>
      <SmartLink link={postPath(p)}>{p.linkLabel}</SmartLink>
    </article>
  ));
}

export function ServiceList({ items, Heading }: { items: { title: string; link: string; photo: Content["services"]["items"][number]["photo"]; description?: string }[]; Heading: "h2" | "h3" }) {
  return (
    <ul className="services">
      {items.map((s, i) => (
        <li key={i}>
          {s.photo && <Image src={s.photo.src} alt="" width={s.photo.width} height={s.photo.height} sizes="(max-width: 640px) 100vw, 380px" />}
          <Heading><SmartLink link={s.link}>{s.title}</SmartLink></Heading>
          {s.description && <p>{s.description}</p>}
        </li>
      ))}
    </ul>
  );
}

export function PeopleList({ people }: { people: Content["people"]["items"] }) {
  return (
    <ul className="people">
      {people.map((p, i) => (
        <li key={i}>
          {p.photo && <Image src={p.photo.src} alt="" width={p.photo.width} height={p.photo.height} sizes="(max-width: 640px) 50vw, 220px" />}
          {p.name}
          {p.role && <span>{p.role}</span>}
        </li>
      ))}
    </ul>
  );
}

export async function ContactDetails() {
  const { general } = await getContent();
  return (
    <address className="contact-details">
      <a href={general.map} target="_blank" rel="noreferrer">{general.address}</a>
      <a href={phoneHref(general.phone)}>{general.phone}</a>
      <a href={`mailto:${general.email}`}>{general.email}</a>
      <a href={general.whatsapp} target="_blank" rel="noreferrer">Join our WhatsApp community</a>
    </address>
  );
}
