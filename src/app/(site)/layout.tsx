import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getContent } from "@/lib/store";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const { general, menu } = await getContent();
  return (
    <>
      <Header name={general.name} logo={general.logo} items={menu.items} />
      {children}
      <Footer general={general} menu={menu} />
    </>
  );
}
