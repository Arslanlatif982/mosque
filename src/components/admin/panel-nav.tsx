"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type Group = { title: string; links: { href: string; title: string }[] };

/** Plain links, so the browser can warn about changes that are not saved. */
export function PanelNav({ groups, children }: { groups: Group[]; children: ReactNode }) {
  const path = usePathname();
  const all = groups.flatMap((g) => g.links);
  const list = (
    <>
      {groups.map((g) => (
        <div key={g.title}>
          <h2>{g.title}</h2>
          <ul>{g.links.map((l) => <li key={l.href}><a href={l.href} aria-current={path === l.href ? "page" : undefined}>{l.title}</a></li>)}</ul>
        </div>
      ))}
      <a href="/" target="_blank">Open the website</a>
      {children}
    </>
  );
  return (
    <>
      <nav className="panel-nav" aria-label="Panel">
        <strong>Website panel</strong>
        {list}
      </nav>
      <details className="panel-menu">
        <summary>{all.find((l) => l.href === path)?.title ?? "Menu"}</summary>
        <nav aria-label="Panel">{list}</nav>
      </details>
    </>
  );
}
