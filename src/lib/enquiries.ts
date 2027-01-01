import "server-only";
import { backend } from "./backend";
import { canStore } from "./paths";
import { getContent } from "./store";

type Enquiry = {
  table: "contact_submissions" | "volunteer_submissions";
  row: Record<string, unknown>;
  subject: string;
  text: string;
  replyTo: string;
};

async function post(url: string, headers: Record<string, string>, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
}

/** Keeps an enquiry for the panel, and sends it to any other service that is set up. True if at least one worked. */
export async function deliver({ table, row, subject, text, replyTo }: Enquiry) {
  const env = process.env;
  const jobs: Promise<void>[] = [];
  if (canStore()) jobs.push(backend().addMessage({ subject, text, replyTo }));
  if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
    const key = env.SUPABASE_SERVICE_ROLE_KEY;
    jobs.push(
      post(`${env.SUPABASE_URL}/rest/v1/${table}`, { apikey: key, Authorization: `Bearer ${key}`, Prefer: "return=minimal" }, row),
    );
  }
  if (env.RESEND_API_KEY && env.ENQUIRY_EMAIL_FROM) {
    jobs.push(
      post(
        "https://api.resend.com/emails",
        { Authorization: `Bearer ${env.RESEND_API_KEY}` },
        { from: env.ENQUIRY_EMAIL_FROM, to: env.ENQUIRY_EMAIL_TO || (await getContent()).general.email, reply_to: replyTo, subject, text },
      ),
    );
  }
  const results = await Promise.allSettled(jobs);
  for (const r of results) if (r.status === "rejected") console.error("Enquiry delivery failed:", r.reason);
  if (!jobs.length) console.error("Enquiry not delivered: this host keeps no files, so set up Supabase or Resend.");
  return results.some((r) => r.status === "fulfilled");
}
