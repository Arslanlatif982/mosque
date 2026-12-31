import { describe, expect, it } from "vitest";
import { appeal, site, type PrayerDay } from "@/content/site";
import { clock, londonNow, nextPrayer } from "@/lib/prayer";
import { cover, parseTimetable, savedTimetable } from "@/lib/timetable";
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
  it("reads a row of the original timetable", () =>
    expect(parseTimetable("<tr><td> 1 January 2026 <br> Rajab 12, 1447 AH </td><td>6:21 am</td><td>6:21 am</td><td>8:03 am</td><td>12:04 pm</td><td>12:04 pm</td><td>2:18 pm</td><td>2:18 pm</td><td>4:04 pm</td><td>4:04 pm</td><td>5:46 pm</td><td>5:46 pm</td><td>12:04 am</td></tr>")).toEqual([savedTimetable()[0]]));
  it("covers every day of this year and next January", () => {
    const dates = cover(savedTimetable(), "2026-12-31").map((d) => d.date);
    expect(dates).toHaveLength(396);
    expect(new Set(dates).size).toBe(396);
    expect(cover(savedTimetable(), "2027-01-01")[0]!.date).toBe("2027-01-01");
  });
  it("shows 12-hour times", () => expect(["00:04", "12:03", "16:03"].map(clock)).toEqual(["12:04 am", "12:03 pm", "4:03 pm"]));
});
