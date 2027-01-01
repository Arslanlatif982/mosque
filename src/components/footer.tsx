import Link from "next/link";
import type { Content } from "@/content/schema";
import { phoneHref, SmartLink } from "./blocks";

export function Footer({ general, menu }: { general: Content["general"]; menu: Content["menu"] }) {
  return (
    <footer className="footer">
      <div className="wrap">
        <h2>{menu.footerHeading}</h2>
        <div className="footer-grid">
          <div>
            <h3>Visit us</h3>
            <a href={general.map} target="_blank" rel="noreferrer">{general.address}</a>
            <a href={phoneHref(general.phone)}>{general.phone}</a>
            <a href={`mailto:${general.email}`}>{general.email}</a>
          </div>
          <div>
            <h3>The centre</h3>
            {menu.centreLinks.map((l, i) => <SmartLink key={i} link={l.link}>{l.title}</SmartLink>)}
          </div>
          <div>
            <h3>Get involved</h3>
            {menu.involvedLinks.map((l, i) => <SmartLink key={i} link={l.link}>{l.title}</SmartLink>)}
            <a href={general.whatsapp} target="_blank" rel="noreferrer">Join our WhatsApp community</a>
            {general.facebook && <a href={general.facebook} target="_blank" rel="noreferrer">Facebook</a>}
          </div>
        </div>
        <div className="footer-end">
          <span>© {new Date().getFullYear()} {general.name}</span>
          <Link href="/privacy-policy">Privacy policy</Link>
        </div>
      </div>
    </footer>
  );
}
