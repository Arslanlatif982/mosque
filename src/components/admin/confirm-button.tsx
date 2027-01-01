"use client";
import { useState } from "react";

/** Asks once more before something that cannot be undone. */
export function ConfirmButton({ label, question }: { label: string; question: string }) {
  const [asked, setAsked] = useState(false);
  return asked ? (
    <span className="row">
      <button className="button danger small">{question}</button>
      <button type="button" className="button outline small" onClick={() => setAsked(false)}>Keep it</button>
    </span>
  ) : (
    <button type="button" className="button outline small" onClick={() => setAsked(true)}>{label}</button>
  );
}
