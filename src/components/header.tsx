"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import type { Content, Photo } from "@/content/schema";
import icon from "@/app/icon.png";

export function Header({ name, logo, items }: { name: string; logo: Photo | null; items: Content["menu"]["items"] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const menus = useRef<HTMLElement>(null);

  useEffect(() => {
    setOpen(false);
    menus.current?.querySelector("details[open]")?.removeAttribute("open");
  }, [path]);

  useEffect(() => {
    const close = (e: Event) => {
      const menu = menus.current?.querySelector("details[open]");
      if (!menu) return;
      if (e instanceof KeyboardEvent) {
        if (e.key !== "Escape") return;
        menu.querySelector("summary")?.focus();
      } else if (menu.contains(e.target as Node)) return;
      menu.removeAttribute("open");
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);

  const current = (p: string) => (path === p ? ("page" as const) : undefined);

  return (
    <header className="header">
      <a href="#main" className="skip">Skip to content</a>
      <div className="wrap header-row">
        <Link href="/" className="brand" aria-label={`${name}, home`}>
          <Image src={logo?.src ?? icon} alt="" width={48} height={48} priority />
          <span>Inverclyde<br />Muslim Centre</span>
        </Link>
        <nav ref={menus} className="nav" aria-label="Main">
          {items.map((item, i) =>
            item.children.length ? (
              <details key={i} name="menu">
                <summary>{item.title}<ChevronDown size={16} aria-hidden /></summary>
                <ul>
                  {item.children.map((c, n) => (
                    <li key={n}><Link href={c.link} aria-current={current(c.link)}>{c.title}</Link></li>
                  ))}
                </ul>
              </details>
            ) : (
              <Link key={i} href={item.link} aria-current={current(item.link)}>{item.title}</Link>
            ),
          )}
        </nav>
        <Link href="/donate" className="button gold header-donate">Donate</Link>
        <button
          type="button"
          className="menu-button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(!open)}
        >
          {open ? <X aria-hidden /> : <Menu aria-hidden />}
        </button>
      </div>
      <nav id="mobile-nav" className="mobile-nav" aria-label="Main" hidden={!open}>
        {items.flatMap((item) => (item.children.length ? item.children : [item])).map((item, i) => (
          <Link key={i} href={item.link} aria-current={current(item.link)}>{item.title}</Link>
        ))}
      </nav>
    </header>
  );
}
