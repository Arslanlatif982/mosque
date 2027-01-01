import { after } from "next/server";
import saved from "@/content/timetable.json";
import { londonNow, type PrayerDay } from "@/lib/prayer";
import type { TimetableRow } from "@/lib/timetable-file";

/** The page this site matches. A correction made there appears here within an hour. */
export const TIMETABLE_URL = "https://imcgreenock.co.uk/prayer-times/";


const toDay = ([date, hijri, fajr, fajrIq, sunrise, dhuhr, dhuhrIq, asr, asrIq, maghrib, maghribIq, isha, ishaIq, midnight]: TimetableRow): PrayerDay => ({
  date: date!,
  hijri: hijri!,
  midnight: midnight!,
  times: [
    { name: "Fajr", begins: fajr!, iqamah: fajrIq || undefined },
    { name: "Sunrise", begins: sunrise! },
    { name: "Dhuhr", begins: dhuhr!, iqamah: dhuhrIq || undefined },
    { name: "Asr", begins: asr!, iqamah: asrIq || undefined },
    { name: "Maghrib", begins: maghrib!, iqamah: maghribIq || undefined },
    { name: "Isha", begins: isha!, iqamah: ishaIq || undefined },
  ],
});

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number | string) => String(n).padStart(2, "0");

function to24(text: string) {
  const m = /^(\d{1,2}):(\d{2}) (am|pm)$/i.exec(text);
  return m ? `${pad((Number(m[1]) % 12) + (m[3]!.toLowerCase() === "pm" ? 12 : 0))}:${m[2]}` : null;
}

/** Reads the monthly table out of the original page. Rows it cannot read in full are left out. */
export function parseTimetable(html: string): PrayerDay[] {
  const days: PrayerDay[] = [];
  for (const [, row] of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)) {
    const cells = [...row!.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((c) => c[1]!.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    const date = /^(\d{1,2}) ([A-Z][a-z]+) (\d{4}) ?(.*)$/.exec(cells[0] ?? "");
    const month = date ? MONTHS.indexOf(date[2]!) + 1 : 0;
    const times = cells.slice(1).map(to24);
    if (!date || !month || times.length !== 12 || times.some((t) => !t)) continue;
    days.push(toDay([`${date[3]}-${pad(month)}-${pad(date[1]!)}`, date[4]!, ...(times as string[])]));
  }
  return days;
}

async function load(init?: RequestInit) {
  const res = await fetch(TIMETABLE_URL, { ...init, cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`Timetable page returned ${res.status}`);
  return res.text();
}

/** Every month as the original page shows it, or null if the page cannot be read. */
async function live() {
  try {
    const nonce = /name="fiveprayer_nonce" value="([^"]+)"/.exec(await load())?.[1];
    if (!nonce) throw new Error("Timetable page has no month form");
    const pages = await Promise.all(
      MONTHS.map((_, i) => load({ method: "POST", body: new URLSearchParams({ fiveprayer_nonce: nonce, newMonth: String(i + 1) }).toString(), headers: { "Content-Type": "application/x-www-form-urlencoded" } })),
    );
    const days = pages.flatMap(parseTimetable);
    if (days.length < 365) throw new Error(`Timetable page gave ${days.length} days`);
    return days;
  } catch (e) {
    console.warn("Using the saved prayer timetable:", e);
    return null;
  }
}

/** Fills this year and next January from the same calendar dates when the source has not reached them yet. */
export function cover(days: PrayerDay[], today: string): PrayerDay[] {
  const year = Number(today.slice(0, 4));
  const known = new Set(days.map((d) => d.date));
  // When two years are known, the later one is copied.
  const newest = [...new Map([...days].sort((a, b) => a.date.localeCompare(b.date)).map((d) => [d.date.slice(5), d])).values()];
  const copy = (y: number, only: string) =>
    newest
      .filter((d) => d.date.slice(5).startsWith(only))
      .map((d) => ({ ...d, date: `${y}-${d.date.slice(5)}`, hijri: "" }))
      .filter((d) => !known.has(d.date));
  return [...days, ...copy(year, ""), ...copy(year + 1, "01")]
    .filter((d) => d.date.slice(0, 4) >= String(year))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export const savedTimetable = () => (saved as TimetableRow[]).map(toDay);

const HOUR = 3_600_000;
const RETRY = 5 * 60_000;
let known: PrayerDay[] | null = null;
let checkAfter = 0;

/** Days added in the panel come first. Answers at once with the latest known times, and checks the original page again in the background every hour. */
export async function getTimetable(own: TimetableRow[]) {
  if (Date.now() >= checkAfter) {
    checkAfter = Date.now() + RETRY;
    const check = live().then((days) => {
      if (!days) return;
      known = days;
      checkAfter = Date.now() + HOUR;
    });
    after(check);
  }
  const added = new Set(own.map((r) => r[0]));
  const others = (known ?? savedTimetable()).filter((d) => !added.has(d.date));
  return cover([...others, ...own.map(toDay)], londonNow().date);
}
