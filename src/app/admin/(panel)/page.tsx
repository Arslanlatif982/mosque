import Image from "next/image";
import { ArrowRight, CircleCheck, HandHeart, House, Images, Newspaper } from "lucide-react";
import { when, senderOf, subjectOf } from "@/components/admin/page-title";
import { isSection, sectionInfo } from "@/content/schema";
import { requireUser } from "@/lib/auth";
import { backend } from "@/lib/backend";
import { donationsOpen } from "@/lib/config";
import { getContent } from "@/lib/store";

const actions = [
  { href: "/admin/edit/news", title: "Write a news post", text: "Share an update with photos and videos", Icon: Newspaper },
  { href: "/admin/edit/appeal", title: "Update the appeal", text: "Money raised, bank details and pictures", Icon: HandHeart },
  { href: "/admin/edit/home", title: "Change the home page", text: "Headings, welcome text and photos", Icon: House },
  { href: "/admin/edit/media", title: "Add to the gallery", text: "Photos and videos on the Media page", Icon: Images },
];

export default async function Page() {
  const user = await requireUser();
  const [{ messages }, history, { appeal }] = await Promise.all([backend().messages(3), backend().history(5), getContent()]);
  const { bank, future, designs } = appeal;
  const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;
  const known = future.raised !== null && future.target;
  const steps = [
    { done: donationsOpen(), text: "Card payments", help: "Needs the Stripe key on the server" },
    { done: Boolean(bank.bank && bank.accountName && bank.accountNumber && bank.sortCode), text: "Bank transfer details", href: "/admin/edit/appeal" },
    { done: Boolean(known), text: "Money raised and target", href: "/admin/edit/appeal" },
    { done: Boolean(appeal.video), text: "Appeal video", href: "/admin/edit/appeal" },
  ];
  const windows = [designs[4], designs[0], designs[3]].filter((p) => p != null);
  return (
    <div className="start">
      <section className="welcome">
        <div>
          <h1>Assalamu alaikum, {user.replace(/^./, (c) => c.toUpperCase())}</h1>
          {known ? (
            <div className="progress">
              <p><strong>{pounds(future.raised!)}</strong> raised of {pounds(future.target!)} for the new building</p>
              <progress value={Math.min(future.raised!, future.target!)} max={future.target!} aria-label="New building appeal" />
            </div>
          ) : (
            <p>Everything on the website can be changed from here. Add the amount raised to show donors how far the appeal has come.</p>
          )}
          <a className="button gold" href="/admin/edit/appeal">{known ? "Update the amount" : "Add the amount raised"}</a>
        </div>
        <div className="arcade" aria-hidden>
          {windows.map((p) => <div className="arch" key={p.src}><Image src={p.src} alt="" fill sizes="200px" /></div>)}
        </div>
      </section>

      <ul className="actions">
        {actions.map(({ href, title, text, Icon }) => (
          <li key={href}><Icon size={24} aria-hidden /><a href={href}>{title}</a><p>{text}</p></li>
        ))}
      </ul>

      <div className="columns">
        <section className="sheet">
          <h2>Ready for donations</h2>
          <ul className="steps-list">
            {steps.map((s) => (
              <li key={s.text} className={s.done ? "done" : undefined}>
                <CircleCheck size={20} aria-hidden />
                <span>{!s.done && s.href ? <a href={s.href}>{s.text}</a> : s.text}{!s.done && s.help && <small>{s.help}</small>}</span>
                <b>{s.done ? "Done" : "To add"}</b>
              </li>
            ))}
          </ul>
        </section>
        <section className="sheet">
          <h2>Latest messages</h2>
          {messages.length === 0 ? (
            <p className="quiet">Messages from the contact and volunteer forms appear here.</p>
          ) : (
            <>
              <ul className="rows">
                {messages.map((m) => (
                  <li key={m.id}><span className="initial" aria-hidden>{senderOf(m.text)[0]!.toUpperCase()}</span><span>{senderOf(m.text)}<small>{subjectOf(m.subject)}, {when(m.at)}</small></span></li>
                ))}
              </ul>
              <a className="more" href="/admin/messages">Read all messages<ArrowRight size={16} aria-hidden /></a>
            </>
          )}
        </section>
        <section className="sheet">
          <h2>Recent changes</h2>
          {history.length === 0 ? (
            <p className="quiet">Each save is listed here, and you can undo it.</p>
          ) : (
            <>
              <ul className="rows">
                {history.map((h) => <li key={h.id}><span>{isSection(h.key) ? sectionInfo[h.key].title : h.key}<small>{h.user}, {when(h.at)}</small></span></li>)}
              </ul>
              <a className="more" href="/admin/history">Undo a change<ArrowRight size={16} aria-hidden /></a>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
