import Image from "next/image";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { appeal, portrait, roles, site, type Cause } from "@/content/site";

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

export function Prose({ children }: { children: string }) {
  if (!children) return null;
  return (
    <div className="prose">
      <ReactMarkdown
        components={{
          a: ({ href = "", children }) =>
            href.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href}>{children}</a>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

export function Video({ src, title, poster }: { src: string; title: string; poster?: string | null }) {
  return (
    <figure className="video">
      <video controls preload="metadata" playsInline src={src} poster={poster ?? undefined} aria-label={title} />
      <figcaption>{title}</figcaption>
    </figure>
  );
}

/** Shows only once the centre has confirmed both figures. */
export function Progress({ cause }: { cause: Cause }) {
  if (cause.raised === null || !cause.target) return null;
  const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
  return (
    <div className="progress">
      <progress value={Math.min(cause.raised, cause.target)} max={cause.target} aria-label={`${cause.title} progress`} />
      <p><strong>{pounds(cause.raised)}</strong> raised of {pounds(cause.target)}</p>
    </div>
  );
}

export function AppealBand() {
  return (
    <aside className="appeal-band">
      <div className="wrap">
        <div>
          <h2>{appeal.heading}</h2>
          <p>{appeal.intro}</p>
        </div>
        <Link href="/donate" className="button gold">Donate to the new building</Link>
      </div>
    </aside>
  );
}

export function PeopleList({ names }: { names: string[] }) {
  return (
    <ul className="people">
      {names.map((name) => {
        const photo = portrait(name);
        return (
          <li key={name}>
            {photo && <Image src={photo.src} alt="" width={photo.width} height={photo.height} sizes="(max-width: 640px) 50vw, 220px" />}
            {name}
            {roles[name] && <span>{roles[name]}</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function ContactDetails() {
  return (
    <address className="contact-details">
      <a href={site.map} target="_blank" rel="noreferrer">{site.address}</a>
      <a href={site.phoneHref}>{site.phone}</a>
      <a href={`mailto:${site.email}`}>{site.email}</a>
      <a href={site.whatsapp} target="_blank" rel="noreferrer">Join our WhatsApp community</a>
    </address>
  );
}
