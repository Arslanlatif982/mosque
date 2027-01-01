import type { PrayerDay } from "./prayer";

/** Date, hijri date, then the times in the order of the timetable's columns. Times are HH:MM, or empty. */
export type TimetableRow = string[];
export const columns = ["Date", "Hijri", "Fajr", "Fajr iqamah", "Sunrise", "Dhuhr", "Dhuhr iqamah", "Asr", "Asr iqamah", "Maghrib", "Maghrib iqamah", "Isha", "Isha iqamah", "Midnight"];
/** The columns that every day needs. */
const needed = [2, 4, 5, 7, 9, 11];

const pad = (n: number | string) => String(n).padStart(2, "0");

export const toRow = (d: PrayerDay): TimetableRow => [d.date, d.hijri, ...d.times.flatMap((t) => (t.name === "Sunrise" ? [t.begins] : [t.begins, t.iqamah ?? ""])), d.midnight];
/** Commas are left out of the Hijri date so that the file needs no quotes. */
export const toCsv = (days: PrayerDay[]) => [columns, ...days.map(toRow)].map((r) => r.map((c) => c.replace(/,/g, "")).join(",")).join("\r\n") + "\r\n";

function readDate(text: string) {
  const a = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text), b = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text);
  const [y, m, d] = a ? [a[1]!, a[2]!, a[3]!] : b ? [b[3]!, b[2]!, b[1]!] : [];
  if (!y) return null;
  const date = `${y}-${pad(m!)}-${pad(d!)}`;
  const real = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(real.getTime()) && real.toISOString().startsWith(date) ? date : null;
}
function readTime(text: string) {
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]m)?$/i.exec(text);
  if (!m) return null;
  const half = m[3]?.toLowerCase();
  const hour = half ? (Number(m[1]) % 12) + (half === "pm" ? 12 : 0) : Number(m[1]);
  return hour < 24 && Number(m[2]) < 60 && (!half || (Number(m[1]) >= 1 && Number(m[1]) <= 12)) ? `${pad(hour)}:${m[2]}` : null;
}

/** Reads a timetable saved from a spreadsheet as CSV. Throws a message the person can act on. */
export function parseTimetableFile(text: string): TimetableRow[] {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const split = lines[0]!.includes("\t") ? "\t" : lines[0]!.includes(";") ? ";" : ",";
  const rows: TimetableRow[] = [];
  const seen = new Set<string>();
  lines.forEach((line, i) => {
    const cells = line.split(split).map((c) => c.trim().replace(/^"(.*)"$/, "$1").trim());
    if (cells.every((c) => !c) || (i === 0 && /^date$/i.test(cells[0]!))) return;
    const at = `Line ${i + 1}`;
    if (cells.length < columns.length) throw new Error(`${at} has ${cells.length} columns. The file needs ${columns.length}, in the same order as the downloaded one.`);
    const date = readDate(cells[0]!);
    if (!date) throw new Error(`${at}: “${cells[0]}” is not a date. Write it like 31/01/2027.`);
    if (seen.has(date)) throw new Error(`${at}: ${cells[0]} is in the file twice.`);
    seen.add(date);
    const times = cells.slice(2, columns.length).map((c, n) => {
      if (!c && !needed.includes(n + 2)) return "";
      const time = readTime(c);
      if (!time) throw new Error(`${at}, ${columns[n + 2]}: “${c}” is not a time. Write it like 16:05 or 4:05 pm.`);
      return time;
    });
    const row = [date, cells[1]!.slice(0, 60), ...times];
    const order = [2, 4, 5, 7, 9];
    for (let n = 1; n < order.length; n++)
      if (row[order[n]!]! <= row[order[n - 1]!]!) throw new Error(`${at}: ${columns[order[n]!]} is not later than ${columns[order[n - 1]!]}. Use 24-hour times, or add am and pm.`);
    rows.push(row);
  });
  if (!rows.length) throw new Error("There are no days in this file.");
  if (rows.length > 800) throw new Error("This file has too many days. Use one or two years.");
  return rows.sort((a, b) => a[0]!.localeCompare(b[0]!));
}
