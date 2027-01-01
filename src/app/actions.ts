"use server";
import { redirect } from "next/navigation";
import Stripe from "stripe";
import { siteUrl } from "@/lib/config";
import { deliver } from "@/lib/enquiries";
import { getContent } from "@/lib/store";
import { contactSchema, donationSchema, volunteerSchema } from "@/lib/schemas";

export type FormState = { ok: boolean; message: string } | null;

async function undelivered(what: string): Promise<FormState> {
  const { phone, email } = (await getContent()).general;
  return { ok: false, message: `Your ${what} could not be sent. Please phone ${phone} or email ${email}.` };
}

export async function sendContact(_: FormState, form: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return { ok: false, message: "Please complete every field with a valid email address." };
  const d = parsed.data;
  const thanks = { ok: true, message: "Thank you. Your message has been received." };
  if (d.trap) return thanks;
  const sent = await deliver({
    table: "contact_submissions",
    row: { first_name: d.firstName, last_name: d.lastName, email: d.email, message: d.message },
    subject: "New IMC contact message",
    text: `Name: ${d.firstName} ${d.lastName}\nEmail: ${d.email}\n\n${d.message}`,
    replyTo: d.email,
  });
  return sent ? thanks : undelivered("message");
}

export async function sendVolunteer(_: FormState, form: FormData): Promise<FormState> {
  const { volunteer } = await getContent();
  const parsed = volunteerSchema(volunteer.areas, volunteer.consents.length).safeParse({
    ...Object.fromEntries(form),
    areas: form.getAll("areas"),
    consents: volunteer.consents.map((_, i) => form.get(`consent${i}`) === "on"),
  });
  if (!parsed.success)
    return {
      ok: false,
      message: "Please complete your details, choose at least one area and tick every box under Terms of service.",
    };
  const { trap, ...d } = parsed.data;
  const thanks = { ok: true, message: "Thank you. Your volunteer application has been received." };
  if (trap) return thanks;
  const sent = await deliver({
    table: "volunteer_submissions",
    row: { name: d.name, email: d.email, details: d },
    subject: "New IMC volunteer application",
    text: [
      `Name: ${d.name}`,
      `Title: ${d.title}`,
      `Email: ${d.email}`,
      `Phone: ${d.phone}`,
      `Areas: ${d.areas.join(", ")}`,
      `Availability: ${d.availability}`,
      `Staying overnight: ${d.overnight}`,
      `Comments: ${d.comments || "None"}`,
    ].join("\n"),
    replyTo: d.email,
  });
  return sent ? thanks : undelivered("application");
}

export async function startDonation(_: FormState, form: FormData): Promise<FormState> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return { ok: false, message: "Online donations are not open yet. No payment has been taken." };
  const parsed = donationSchema.safeParse({
    ...Object.fromEntries(form),
    anonymous: form.get("anonymous") === "on",
  });
  if (!parsed.success)
    return {
      ok: false,
      message: "Please enter an amount of £1 or more, your name and a valid email address.",
    };
  const d = parsed.data;
  const { appeal, general } = await getContent();
  const cause = appeal[d.cause];
  const metadata = {
    cause: cause.title,
    donor_name: d.name,
    anonymous: d.anonymous ? "yes" : "no",
    message: d.message,
  };
  const monthly = d.frequency === "monthly";
  let url: string | null = null;
  try {
    const session = await new Stripe(key).checkout.sessions.create({
      mode: monthly ? "subscription" : "payment",
      customer_email: d.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "gbp",
            unit_amount: Math.round(d.amount * 100),
            product_data: { name: `${cause.title}, ${general.name}` },
            ...(monthly ? { recurring: { interval: "month" as const } } : {}),
          },
        },
      ],
      metadata,
      ...(monthly
        ? { subscription_data: { metadata } }
        : { submit_type: "donate" as const, payment_intent_data: { metadata } }),
      success_url: `${siteUrl()}/donation-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl()}/donation-cancelled`,
    });
    url = session.url;
  } catch (error) {
    console.error("Stripe checkout failed:", error);
  }
  if (!url)
    return { ok: false, message: `The payment page could not be opened. No payment has been taken. Please try again or phone ${general.phone}.` };
  redirect(url);
}
