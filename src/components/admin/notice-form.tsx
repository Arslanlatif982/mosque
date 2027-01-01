"use client";
import { useActionState, type ReactNode } from "react";
import type { Notice } from "@/app/admin/actions";

/** A small form that shows the answer from the server below its button. */
export function NoticeForm({ action, button, busy, confirm, children }: {
  action: (s: Notice, f: FormData) => Promise<Notice>;
  button: string;
  busy: string;
  confirm?: boolean;
  children: ReactNode;
}) {
  const [state, submit, pending] = useActionState(action, null);
  return (
    <form action={submit} className={confirm ? "inline-form" : "form"}>
      {children}
      <button className={confirm ? "button outline small" : "button primary"} disabled={pending}>{pending ? busy : button}</button>
      <p role="status" className={state && !state.ok ? "status error" : "status"}>{state?.message}</p>
    </form>
  );
}
