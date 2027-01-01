import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireUser } from "@/lib/auth";
import { listMessages } from "@/lib/messages";
import { removeMessage } from "../../actions";

const when = (at: string) => new Date(at).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "long", timeStyle: "short" });

export default async function Page() {
  await requireUser();
  const { total, messages } = await listMessages();
  return (
    <>
      <h1>Messages</h1>
      <p>Everything sent through the contact and volunteer forms. Delete messages once you no longer need them, because they hold personal details.</p>
      {total > messages.length && <p>Showing the newest {messages.length} of {total}.</p>}
      {total === 0 && <p>No messages yet.</p>}
      <ul className="messages">
        {messages.map((m) => (
          <li key={m.id} className="card">
            <h2>{m.subject.replace("New IMC ", "").replace(/^./, (c) => c.toUpperCase())}</h2>
            <p className="fine">{when(m.at)}</p>
            <p className="message-text">{m.text}</p>
            <div className="row">
              <a className="button outline small" href={`mailto:${m.replyTo}`}>Reply by email</a>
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
