import { z } from "zod";

const short = z.string().trim().min(1).max(100);
const email = z.string().trim().email().max(255);
/** Hidden field that people never fill in. Bots do. */
const trap = z.string().max(500).default("");

export const contactSchema = z.object({
  firstName: short,
  lastName: short,
  email,
  message: z.string().trim().min(1).max(4000),
  trap,
});

/** The areas and statements come from the panel. */
export const volunteerSchema = (known: string[], statements: number) => z.object({
  name: short,
  email,
  title: short,
  phone: z.string().trim().min(5).max(40),
  availability: z.string().trim().min(1).max(1000),
  overnight: z.enum(["Yes", "No"]),
  areas: z.array(z.string().refine((v) => known.includes(v))).min(1),
  consents: z.array(z.boolean()).length(statements).refine((v) => v.every(Boolean)),
  comments: z.string().max(4000),
  trap,
});

export const donationSchema = z.object({
  cause: z.enum(["future", "general"]),
  frequency: z.enum(["one-time", "monthly"]),
  /** Pounds, with at most two decimal places. */
  amount: z
    .string()
    .trim()
    .regex(/^\d{1,6}(\.\d{1,2})?$/)
    .transform(Number)
    .refine((v) => v >= 1 && v <= 100000),
  name: short,
  email,
  /** Stripe metadata values hold up to 500 characters. */
  message: z.string().max(500),
  anonymous: z.boolean(),
});
