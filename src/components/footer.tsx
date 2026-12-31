import Link from "next/link";
import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <h2>{site.footer}</h2>
        <div className="footer-grid">
          <div>
            <h3>Visit us</h3>
            <a href={site.map} target="_blank" rel="noreferrer">{site.address}</a>
            <a href={site.phoneHref}>{site.phone}</a>
            <a href={`mailto:${site.email}`}>{site.email}</a>
          </div>
          <div>
            <h3>The centre</h3>
            <Link href="/mosque">Our mosque</Link>
            <Link href="/services">Our services</Link>
            <Link href="/prayer-times">Prayer times</Link>
            <Link href="/muslim-burial-area">Muslim burial area</Link>
            <Link href="/about-us">About us</Link>
          </div>
          <div>
            <h3>Get involved</h3>
            <Link href="/donate">Donate</Link>
            <Link href="/official-imc-volunteering">Volunteer</Link>
            <a href={site.whatsapp} target="_blank" rel="noreferrer">Join our WhatsApp community</a>
            {site.facebook && <a href={site.facebook} target="_blank" rel="noreferrer">Facebook</a>}
          </div>
        </div>
        <div className="footer-end">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <Link href="/privacy-policy">Privacy policy</Link>
        </div>
      </div>
    </footer>
  );
}
