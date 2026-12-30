import { describe, expect, it } from "vitest";
import { appeal, site, type PrayerDay } from "@/content/site";
import { londonNow, nextPrayer } from "@/lib/prayer";
import { contactSchema, donationSchema, volunteerSchema } from "@/lib/schemas";

const donation = { cause: "future", frequency: "one-time", amount: "25", name: "Test Visitor", email: "visitor@example.com", message: "", anonymous: false };
const volunteer = { name: "Test Visitor", email: "visitor@example.com", title: "Mx", phone: "01475725744", availability: "Wednesday", overnight: "No", areas: ["Events"], consents: [true, true, true], comments: "" };
const ok = (change: object) => donationSchema.safeParse({ ...donation, ...change }).success;

describe("donations", () => {
  it("accepts every preset amount, one-time and monthly", () => {
    for (const a of appeal.amounts) expect(ok({ amount: String(a) })).toBe(true);
    expect(ok({ frequency: "monthly" })).toBe(true);
    expect(ok({ amount: "12.50" })).toBe(true);
  });
  it("rejects amounts that are empty, below £1, negative, too precise or not plain numbers", () => {
    for (const amount of ["", "0", "0.5", "-10", "25.005", "1e3", "NaN", "100001"]) expect(ok({ amount })).toBe(false);
  });
  it("offers the new building and general funds, not the finished graveyard appeal", () => {
    for (const c of appeal.causes) expect(ok({ cause: c.id })).toBe(true);
    expect(ok({ cause: "graveyard" })).toBe(false);
  });
});

describe("enquiries", () => {
  it("requires all three volunteer consents and at least one known area", () => {
    const valid = (c: object) => volunteerSchema.safeParse({ ...volunteer, ...c }).success;
    expect(valid({})).toBe(true);
    expect(valid({ consents: [true, false, true] })).toBe(false);
    expect(valid({ areas: [] })).toBe(false);
    expect(valid({ areas: ["Unknown"] })).toBe(false);
  });
  it("keeps all 16 volunteering areas", () => expect(site.volunteerAreas).toHaveLength(16));
  it("requires a valid email and a message", () => {
    expect(contactSchema.safeParse({ firstName: "A", lastName: "B", email: "nope", message: "Hi" }).success).toBe(false);
    expect(contactSchema.safeParse({ firstName: "A", lastName: "B", email: "a@b.co", message: " " }).success).toBe(false);
  });
});

describe("prayer times", () => {
  const day = (date: string): PrayerDay => ({ date, hijri: "", midnight: "", times: [{ name: "Fajr", begins: "05:00" }, { name: "Sunrise", begins: "07:00" }, { name: "Dhuhr", begins: "12:30" }, { name: "Isha", begins: "20:00" }] });
  const days = [day("2027-01-01"), day("2027-01-02")];
  it("uses Greenock time in summer", () => expect(londonNow(new Date("2026-07-01T23:30:00Z"))).toEqual({ date: "2026-07-02", time: "00:30" }));
  it("skips sunrise", () => expect(nextPrayer(days, { date: "2027-01-01", time: "06:00" })).toMatchObject({ name: "Dhuhr", inMinutes: 390 }));
  it("rolls over to tomorrow's Fajr", () => expect(nextPrayer(days, { date: "2027-01-01", time: "21:00" })).toMatchObject({ name: "Fajr", inMinutes: 480 }));
  it("shows nothing when the timetable does not cover today", () => expect(nextPrayer(days, { date: "2028-01-01", time: "06:00" })).toBeNull());
});
