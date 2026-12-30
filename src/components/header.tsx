"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { nav, site } from "@/content/site";
import logo from "@/app/icon.png";

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const services = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    setOpen(false);
    services.current?.removeAttribute("open");
  }, [path]);

  useEffect(() => {
    const close = (e: Event) => {
      const menu = services.current;
      if (!menu?.open) return;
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
        <Link href="/" className="brand" aria-label={`${site.name}, home`}>
          <Image src={logo} alt="" width={48} height={48} priority />
          <span>Inverclyde<br />Muslim Centre</span>
        </Link>
        <nav className="nav" aria-label="Main">
          {nav.map((item) =>
            item.children ? (
              <details key={item.path} ref={services}>
                <summary>{item.title}<ChevronDown size={16} aria-hidden /></summary>
                <ul>
                  {item.children.map((c) => (
                    <li key={c.path}><Link href={c.path} aria-current={current(c.path)}>{c.title}</Link></li>
                  ))}
                </ul>
              </details>
            ) : (
              <Link key={item.path} href={item.path} aria-current={current(item.path)}>{item.title}</Link>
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
        {nav.flatMap((item) => item.children ?? [item]).map((item) => (
          <Link key={item.path} href={item.path} aria-current={current(item.path)}>{item.title}</Link>
        ))}
      </nav>
    </header>
  );
}
