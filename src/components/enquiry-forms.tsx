"use client";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { sendContact, sendVolunteer, type FormState } from "@/app/actions";

function EnquiryForm({ action, label, button, children }: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  label: string;
  button: string;
  children: ReactNode;
}) {
  const [state, submit, pending] = useActionState(action, null);
  const status = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (state) status.current?.focus();
  }, [state]);

  if (state?.ok) return <p ref={status} tabIndex={-1} role="status" className="card status">{state.message}</p>;
  return (
    // React resets a form after its action runs. Cancelling that keeps what was typed if sending fails.
    <form
      className="card form"
      aria-label={label}
      action={submit}
      onReset={(e) => e.preventDefault()}
    >
      <h2>{label}</h2>
      {children}
      <input className="trap" name="trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="button primary" disabled={pending}>{pending ? "Sending…" : button}</button>
      {state && <p ref={status} tabIndex={-1} role="alert" className="status error">{state.message}</p>}
    </form>
  );
}

export function ContactForm({ title }: { title: string }) {
  return (
    <EnquiryForm action={sendContact} label={title} button="Send message">
      <div className="pair">
        <label className="field">First name<input name="firstName" required maxLength={100} autoComplete="given-name" /></label>
        <label className="field">Last name<input name="lastName" required maxLength={100} autoComplete="family-name" /></label>
      </div>
      <label className="field">Email<input name="email" type="email" required maxLength={255} autoComplete="email" /></label>
      <label className="field">Message<textarea name="message" required maxLength={4000} rows={6} /></label>
      <p className="fine">We use your details to answer your message. See our <Link href="/privacy-policy">privacy policy</Link>.</p>
    </EnquiryForm>
  );
}

export function VolunteerForm({ areas, consents, policy }: { areas: string[]; consents: string[]; policy: string }) {
  return (
    <EnquiryForm action={sendVolunteer} label="Volunteer application" button="Send application">
      <div className="pair">
        <label className="field">Name<input name="name" required maxLength={100} autoComplete="name" /></label>
        <label className="field">Title<input name="title" required maxLength={100} autoComplete="honorific-prefix" /></label>
        <label className="field">Email<input name="email" type="email" required maxLength={255} autoComplete="email" /></label>
        <label className="field">Contact number<input name="phone" type="tel" required minLength={5} maxLength={40} autoComplete="tel" /></label>
      </div>
      <fieldset>
        <legend>Which areas would you like to assist with?</legend>
        <div className="checks">
          {areas.map((a) => (
            <label className="check" key={a}><input type="checkbox" name="areas" value={a} />{a}</label>
          ))}
        </div>
      </fieldset>
      <label className="field">
        Your availability, and how much time you can commit
        <textarea name="availability" required maxLength={1000} rows={3} />
      </label>
      <fieldset>
        <legend>Will you be staying overnight?</legend>
        <label className="check"><input type="radio" name="overnight" value="Yes" required />Yes</label>
        <label className="check"><input type="radio" name="overnight" value="No" />No</label>
      </fieldset>
      <label className="field">Comments (optional)<textarea name="comments" maxLength={4000} rows={3} /></label>
      <fieldset>
        <legend>Terms of service</legend>
        <p><a href={policy} target="_blank" rel="noreferrer">Read the Volunteer Policy (PDF)</a></p>
        {consents.map((c, i) => (
          <label className="check" key={c}><input type="checkbox" name={`consent${i}`} required />{c}</label>
        ))}
      </fieldset>
    </EnquiryForm>
  );
}
