import { describe, expect, it } from "vitest";
import defaults from "@/content/defaults.json";
import { brokenLinks, fixedPaths, sectionInfo, sections, sitePages, type Content } from "@/content/schema";
import { fieldsOf } from "@/lib/fields";
import { clock, londonNow, nextPrayer, type PrayerDay } from "@/lib/prayer";
import { cover, parseTimetable, savedTimetable } from "@/lib/timetable";
import { parseTimetableFile, toCsv, toRow } from "@/lib/timetable-file";
import { contactSchema, donationSchema, volunteerSchema } from "@/lib/schemas";

const content = defaults as unknown as Content;
const volunteerRules = volunteerSchema(content.volunteer.areas, content.volunteer.consents.length);
const donation = { cause: "future", frequency: "one-time", amount: "25", name: "Test Visitor", email: "visitor@example.com", message: "", anonymous: false };
const volunteer = { name: "Test Visitor", email: "visitor@example.com", title: "Mx", phone: "01475725744", availability: "Wednesday", overnight: "No", areas: ["Events"], consents: [true, true, true], comments: "" };
const ok = (change: object) => donationSchema.safeParse({ ...donation, ...change }).success;

describe("donations", () => {
  it("accepts every preset amount, one-time and monthly", () => {
    for (const a of content.appeal.amounts) expect(ok({ amount: String(a) })).toBe(true);
    expect(ok({ frequency: "monthly" })).toBe(true);
    expect(ok({ amount: "12.50" })).toBe(true);
  });
  it("rejects amounts that are empty, below £1, negative, too precise or not plain numbers", () => {
    for (const amount of ["", "0", "0.5", "-10", "25.005", "1e3", "NaN", "100001"]) expect(ok({ amount })).toBe(false);
  });
  it("offers the new building and general funds, not the finished graveyard appeal", () => {
    for (const cause of ["future", "general"]) expect(ok({ cause })).toBe(true);
    expect(ok({ cause: "graveyard" })).toBe(false);
  });
});

describe("enquiries", () => {
  it("requires all three volunteer consents and at least one known area", () => {
    const valid = (c: object) => volunteerRules.safeParse({ ...volunteer, ...c }).success;
    expect(valid({})).toBe(true);
    expect(valid({ consents: [true, false, true] })).toBe(false);
    expect(valid({ areas: [] })).toBe(false);
    expect(valid({ areas: ["Unknown"] })).toBe(false);
  });
  it("keeps all 16 volunteering areas", () => expect(content.volunteer.areas).toHaveLength(16));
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
  it("reads back its own spreadsheet file, and one saved by Excel", () => {
    const some = savedTimetable().slice(0, 40);
    expect(parseTimetableFile(toCsv(some))).toEqual(some.map((d) => toRow(d).map((c) => c.replace(/,/g, ""))));
    expect(parseTimetableFile("Date;H;1;2;3;4;5;6;7;8;9;10;11;12\n31/01/2027;;6:05;;8:10 am;12:20;1:15 PM;14:40;;16:30:00;;18:10;;\n"))
      .toEqual([["2027-01-31", "", "06:05", "", "08:10", "12:20", "13:15", "14:40", "", "16:30", "", "18:10", "", ""]]);
  });
  it("explains what is wrong in a spreadsheet file", () => {
    const read = (c: string) => () => parseTimetableFile(c);
    expect(read("31/02/2027,,06:05,,08:10,12:20,,14:40,,16:30,,18:10,,")).toThrow("not a date");
    expect(read("31/01/2027,,06:05,,08:10,12:20,,2:40,,16:30,,18:10,,")).toThrow("Asr is not later than Dhuhr");
    expect(read("31/01/2027,,,,08:10,12:20,,14:40,,16:30,,18:10,,")).toThrow("Fajr");
    expect(read("31/01/2027,06:05")).toThrow("2 columns");
  });
  it("copies the newest year when two are known", () => {
    const two = [day("2026-01-05"), { ...day("2027-01-05"), hijri: "new", midnight: "00:01" }];
    expect(cover(two, "2027-06-01").filter((d) => d.date === "2028-01-05")).toMatchObject([{ midnight: "00:01" }]);
  });
  it("shows 12-hour times", () => expect(["00:04", "12:03", "16:03"].map(clock)).toEqual(["12:04 am", "12:03 pm", "4:03 pm"]));
});

describe("editable content", () => {
  const check = (key: keyof typeof sections, change: object) => sections[key].safeParse({ ...content[key], ...change });
  it("accepts the starting content unchanged in every section", () => {
    for (const key of Object.keys(sections) as (keyof typeof sections)[]) expect(sections[key].parse(content[key])).toEqual(content[key]);
  });
  it("has no links to missing pages, and notices one", () => {
    expect(brokenLinks(content)).toEqual([]);
    const fewer = { ...content, pages: { items: content.pages.items.filter((p) => p.slug !== "food-programmes") } };
    expect(brokenLinks(fewer)).toEqual([{ path: "/food-programmes", section: "services" }]);
  });
  it("lists every fixed page once", () => {
    const paths = sitePages(content).map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of fixedPaths) expect(paths).toContain(p);
  });
  it("gives the panel a labelled field for everything", () => {
    const walk = (fields: ReturnType<typeof fieldsOf>): void => fields.forEach((f) => { expect(f.kind && f.label, f.key).toBeTruthy(); if (f.fields) walk(f.fields); });
    for (const key of Object.keys(sections) as (keyof typeof sections)[]) walk(fieldsOf(key));
  });
  it("puts every field of a long section in exactly one tab", () => {
    for (const key of Object.keys(sections) as (keyof typeof sections)[])
      if (sectionInfo[key].parts) expect(sectionInfo[key].parts!.flatMap((p) => p.keys).sort()).toEqual(fieldsOf(key).map((f) => f.key).sort());
  });
  it("refuses links that run code or point to files outside the site", () => {
    expect(check("general", { map: "javascript:alert(1)" }).success).toBe(false);
    for (const link of ["javascript:alert(1)", "//evil.example", "http://plain.example"])
      expect(check("menu", { items: [{ title: "A", link, children: [] }] }).success).toBe(false);
    for (const src of ["https://evil.example/a.webp", "/uploads/../secret.webp", "/etc/passwd"])
      expect(check("home", { welcomePhoto: { src, width: 1, height: 1, alt: "" } }).success).toBe(false);
  });
  it("refuses two pages with one address, or an address the site already uses", () => {
    const page = content.pages.items[0]!;
    expect(check("pages", { items: [page, page] }).success).toBe(false);
    for (const slug of ["donate", "admin", "uploads"]) expect(check("pages", { items: [{ ...page, slug }] }).success).toBe(false);
  });
  it("checks bank details and amounts", () => {
    const bank = { bank: "Bank", accountName: "IMC", accountNumber: "12345678", sortCode: "12-34-56" };
    expect(check("appeal", { bank }).success).toBe(true);
    expect(check("appeal", { bank: { ...bank, accountNumber: "1234567" } }).success).toBe(false);
    expect(check("appeal", { bank: { ...bank, sortCode: "123456" } }).success).toBe(false);
    expect(check("appeal", { defaultAmount: 30 }).success).toBe(false);
  });
});
