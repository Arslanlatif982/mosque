"use client";
import { useActionState, useState } from "react";
import { LockKeyhole } from "lucide-react";
import { startDonation } from "@/app/actions";

export function DonationForm({ open, initialAmount, initialCause, appeal, email, phone, phoneLink }: {
  appeal: { amounts: number[]; future: string; general: string };
  email: string;
  phone: string;
  phoneLink: string;
  open: boolean; initialAmount: string; initialCause: string;
}) {
  const preset = appeal.amounts.map(String).includes(initialAmount);
  const [choice, setChoice] = useState(preset ? initialAmount : "other");
  const [custom, setCustom] = useState("");
  const [frequency, setFrequency] = useState("one-time");
  const [cause, setCause] = useState(initialCause);
  const [state, action, pending] = useActionState(startDonation, null);

  const amount = choice === "other" ? custom : choice;
  const label = `${amount ? ` £${amount}` : ""}${frequency === "monthly" ? " a month" : ""}`;
  const causeTitle = cause === "general" ? appeal.general : appeal.future;
  const mail = `mailto:${email}?subject=${encodeURIComponent(`Donation: ${causeTitle}`)}&body=${encodeURIComponent(`Assalamu Alaikum,\n\nI would like to give${label || " a donation"} to the ${causeTitle}. Please let me know how to pay.\n`)}`;

  return (
    <form action={action} className="card donation-form" id="give" aria-label="Donation">
      <fieldset className="choices two">
        <legend>How often would you like to give?</legend>
        {[["one-time", "One-time"], ["monthly", "Monthly"]].map(([value, text]) => (
          <label key={value}>
            <input type="radio" name="frequency" value={value} checked={frequency === value} onChange={() => setFrequency(value!)} />
            <span>{text}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="choices five">
        <legend>Choose an amount</legend>
        {[...appeal.amounts.map(String), "other"].map((a) => (
          <label key={a}>
            <input type="radio" name="choice" value={a} checked={choice === a} onChange={() => setChoice(a)} />
            <span>{a === "other" ? "Other" : `£${a}`}</span>
          </label>
        ))}
      </fieldset>
      {choice === "other" ? (
        <label className="field">
          Amount in pounds
          <input name="amount" type="number" inputMode="decimal" min="1" max="100000" step="0.01" required value={custom} onChange={(e) => setCustom(e.target.value)} />
        </label>
      ) : (
        <input type="hidden" name="amount" value={choice} />
      )}
      <label className="field">
        Where your gift goes
        <select name="cause" value={cause} onChange={(e) => setCause(e.target.value)}>
          <option value="future">{appeal.future}</option>
          <option value="general">{appeal.general}</option>
        </select>
      </label>

      {open ? (
        <>
          <label className="field">Name<input name="name" required maxLength={100} autoComplete="name" /></label>
          <label className="field">Email<input name="email" type="email" required maxLength={255} autoComplete="email" /></label>
          <label className="field">Message (optional)<textarea name="message" maxLength={500} rows={2} /></label>
          <label className="check"><input type="checkbox" name="anonymous" />Keep my name private</label>
          <button className="button gold wide" disabled={pending}>
            {pending ? "Opening secure payment…" : `Donate${label}`}
          </button>
          <p className="fine"><LockKeyhole size={16} aria-hidden />You pay on Stripe’s secure page. This site never sees your card details.</p>
          {state && <p role="alert" className="status error">{state.message}</p>}
        </>
      ) : (
        <div className="give-by-hand">
          <p>Online card payments are not open yet. Email or call the centre and we will arrange your gift with you.</p>
          <a className="button gold wide" href={mail}>Email us to give{label}</a>
          <a className="button outline wide" href={phoneLink}>Call {phone}</a>
        </div>
      )}
    </form>
  );
}
