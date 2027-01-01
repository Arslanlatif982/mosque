import { requireUser } from "@/lib/auth";
import { donationsOpen } from "@/lib/config";
import { listMessages } from "@/lib/messages";
import { getContent } from "@/lib/store";

export default async function Page() {
  await requireUser();
  const [{ total }, { appeal }] = await Promise.all([listMessages(), getContent()]);
  const { bank, future } = appeal;
  const missing = [
    !appeal.video && { text: "Add the appeal video", href: "/admin/edit/appeal" },
    (future.raised === null || !future.target) && { text: "Add the amount raised and the target, to show the progress bar", href: "/admin/edit/appeal" },
    !(bank.bank && bank.accountName && bank.accountNumber && bank.sortCode) && { text: "Add the bank transfer details", href: "/admin/edit/appeal" },
  ].filter((x) => x !== false);
  return (
    <>
      <h1>What would you like to change?</h1>
      <ul className="tasks">
        <li><a href="/admin/edit/news">Write a news post</a><p>Share an update with text, photos and videos.</p></li>
        <li><a href="/admin/edit/appeal">Update the appeal</a><p>Amounts, progress, bank details and design pictures.</p></li>
        <li><a href="/admin/messages">Read messages</a><p>{total === 0 ? "No messages from the website yet." : total === 1 ? "1 message from the website." : `${total} messages from the website.`}</p></li>
        <li><a href="/admin/edit/home">Change the home page</a><p>Headings, welcome text and photos.</p></li>
      </ul>
      {(missing.length > 0 || !donationsOpen()) && (
        <section>
          <h2>Still to add for donations</h2>
          <ul className="todo">
            {!donationsOpen() && <li>Card payments are off until the Stripe key is set on the server.</li>}
            {missing.map((m) => <li key={m.text}><a href={m.href}>{m.text}</a></li>)}
          </ul>
        </section>
      )}
      <section>
        <h2>Good to know</h2>
        <p>Changes appear on the website as soon as you save. If something goes wrong, open <a href="/admin/history">Earlier versions</a> and put the old one back.</p>
        <p>Prayer times follow the timetable on imcgreenock.co.uk. To use your own, add a yearly file under <a href="/admin/edit/prayer">Prayer times</a>.</p>
      </section>
    </>
  );
}
