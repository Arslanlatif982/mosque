import type { PrayerDay } from "@/content/site";
import saved from "@/content/timetable.json";
import { londonNow } from "@/lib/prayer";

/** The page this site matches. A correction made there appears here within an hour. */
export const TIMETABLE_URL = "https://imcgreenock.co.uk/prayer-times/";

/** Date, hijri date, then the twelve times in the order of the original table's columns. */
type Row = string[];

const toDay = ([date, hijri, fajr, fajrIq, sunrise, dhuhr, dhuhrIq, asr, asrIq, maghrib, maghribIq, isha, ishaIq, midnight]: Row): PrayerDay => ({
  date: date!,
  hijri: hijri!,
  midnight: midnight!,
  times: [
    { name: "Fajr", begins: fajr!, iqamah: fajrIq },
    { name: "Sunrise", begins: sunrise! },
    { name: "Dhuhr", begins: dhuhr!, iqamah: dhuhrIq },
    { name: "Asr", begins: asr!, iqamah: asrIq },
    { name: "Maghrib", begins: maghrib!, iqamah: maghribIq },
    { name: "Isha", begins: isha!, iqamah: ishaIq },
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

const options = { next: { revalidate: 3600 } };
async function load(init?: RequestInit) {
  const res = await fetch(TIMETABLE_URL, { ...init, ...options, signal: AbortSignal.timeout(20_000) });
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
  const copy = (y: number, only: string) =>
    days
      .filter((d) => d.date.slice(5).startsWith(only))
      .map((d) => ({ ...d, date: `${y}-${d.date.slice(5)}`, hijri: "" }))
      .filter((d) => !known.has(d.date));
  return [...days, ...copy(year, ""), ...copy(year + 1, "01")]
    .filter((d) => d.date.slice(0, 4) >= String(year))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export const savedTimetable = () => (saved as Row[]).map(toDay);

export async function getTimetable() {
  return cover((await live()) ?? savedTimetable(), londonNow().date);
}
