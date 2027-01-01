import { Inbox, Mail } from "lucide-react";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { PageTitle, senderOf, subjectOf, when } from "@/components/admin/page-title";
import { requireUser } from "@/lib/auth";
import { backend } from "@/lib/backend";
import { removeMessage } from "../../actions";

export default async function Page() {
  await requireUser();
  const { total, messages } = await backend().messages(100);
  return (
    <>
      <PageTitle title="Messages">From the contact and volunteer forms. Delete a message once you no longer need it, because it holds personal details.</PageTitle>
      {total > messages.length && <p className="quiet">Showing the newest {messages.length} of {total}.</p>}
      {total === 0 && <div className="sheet empty"><Inbox size={36} aria-hidden /><p>No messages yet.</p></div>}
      <ul className="messages">
        {messages.map((m) => (
          <li key={m.id} className="sheet">
            <div className="message-head">
              <span className="initial" aria-hidden>{senderOf(m.text)[0]!.toUpperCase()}</span>
              <div><h2>{senderOf(m.text)}</h2><small>{subjectOf(m.subject)}, {when(m.at)}</small></div>
            </div>
            <p className="message-text">{m.text}</p>
            <div className="row">
              <a className="button primary small" href={`mailto:${m.replyTo}`}><Mail size={17} aria-hidden />Reply by email</a>
              <form action={removeMessage}>
                <input type="hidden" name="id" value={m.id} />
                <ConfirmButton label="Delete" question="Delete for good" />
              </form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
