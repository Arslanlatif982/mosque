"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  BookOpen, Building2, Clock, ExternalLink, Files, HandHeart, HeartHandshake, History, House, Images, Inbox, KeyRound, LayoutDashboard,
  ListTree, Menu, MessageSquare, MoonStar, Newspaper, Phone, Sprout, Users, type LucideIcon,
} from "lucide-react";
import logo from "@/app/icon.png";

const icons: Record<string, LucideIcon> = {
  "/admin": LayoutDashboard, "/admin/messages": Inbox, "/admin/history": History, "/admin/password": KeyRound,
  appeal: HandHeart, news: Newspaper, home: House, mosque: MoonStar, future: Building2, services: HeartHandshake, burial: Sprout, media: Images,
  about: BookOpen, prayer: Clock, contact: MessageSquare, volunteer: Users, pages: Files, general: Phone, menu: ListTree, people: Users,
};
type Link = { href: string; title: string; count?: number };
type Group = { title: string; links: Link[] };

/** Plain links, so the browser can warn about changes that are not saved. */
export function PanelNav({ groups, children }: { groups: Group[]; children: ReactNode }) {
  const path = usePathname();
  const list = (
    <>
      {groups.map((g) => (
        <div key={g.title}>
          <h2>{g.title}</h2>
          <ul>
            {g.links.map((l) => {
              const Icon = icons[l.href] ?? icons[l.href.split("/").pop()!] ?? Files;
              return (
                <li key={l.href}>
                  <a href={l.href} aria-current={path === l.href ? "page" : undefined}>
                    <Icon size={18} aria-hidden />{l.title}{Boolean(l.count) && <span className="count">{l.count}</span>}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );
  const foot = (
    <div className="nav-foot">
      <a href="/" target="_blank"><ExternalLink size={18} aria-hidden />Open the website</a>
      {children}
    </div>
  );
  const brand = <a href="/admin" className="panel-brand"><span><Image src={logo} alt="" width={38} height={38} /></span>IMC Greenock</a>;
  return (
    <>
      <nav className="panel-nav" aria-label="Panel">
        {brand}
        <div className="nav-scroll">{list}</div>
        {foot}
      </nav>
      <details className="panel-menu">
        <summary>{brand}<span className="menu-word"><Menu size={22} aria-hidden />Menu</span></summary>
        <nav aria-label="Panel">{list}{foot}</nav>
      </details>
    </>
  );
}
