import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { PanelNav } from "@/components/admin/panel-nav";
import { sectionInfo } from "@/content/schema";
import { requireUser } from "@/lib/auth";
import { backend } from "@/lib/backend";
import { logout } from "../actions";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const { total } = await backend().messages(0);
  const all = Object.entries(sectionInfo).map(([key, s]) => ({ href: `/admin/edit/${key}`, title: s.title, group: s.group as string }));
  return (
    <div className="panel">
      <a href="#main" className="skip">Skip to content</a>
      <PanelNav
        groups={[
          { title: "Main", links: [{ href: "/admin", title: "Start" }, { href: "/admin/messages", title: "Messages", count: total }, ...all.filter((s) => s.group === "Main")] },
          { title: "Pages", links: all.filter((s) => s.group === "Pages") },
          { title: "Whole site", links: all.filter((s) => s.group === "Whole site") },
          { title: "Panel", links: [{ href: "/admin/history", title: "Earlier versions" }, { href: "/admin/password", title: "Change password" }] },
        ]}
      >
        <form action={logout} className="who">
          <span aria-hidden>{user[0]!.toUpperCase()}</span>{user}
          <button aria-label="Log out" title="Log out"><LogOut size={18} aria-hidden /></button>
        </form>
      </PanelNav>
      <main id="main" className="panel-main">{children}</main>
    </div>
  );
}
