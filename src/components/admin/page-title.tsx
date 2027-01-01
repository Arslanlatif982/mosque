import type { ReactNode } from "react";

export const PageTitle = ({ title, children }: { title: string; children: ReactNode }) => (
  <header className="page-title"><div><h1>{title}</h1><p>{children}</p></div></header>
);

/** Times are shown as they are in Greenock. */
export const when = (at: string) => new Date(at).toLocaleString("en-GB", { timeZone: "Europe/London", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const subjectOf = (subject: string) => subject.replace("New IMC ", "").replace(/^./, (c) => c.toUpperCase());
export const senderOf = (text: string) => /^Name: (.+)$/m.exec(text)?.[1] ?? "Visitor";
