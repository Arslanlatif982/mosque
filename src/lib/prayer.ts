export const prayers = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];

export type PrayerDay = {
  /** YYYY-MM-DD */
  date: string;
  hijri: string;
  midnight: string;
  /** 24-hour HH:MM. Sunrise has no iqamah. */
  times: { name: string; begins: string; iqamah?: string }[];
};

/** Date (YYYY-MM-DD) and time (HH:MM) in Greenock, whatever the visitor's own time zone. */
export function londonNow(now = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(now).map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

/** "16:03" as "4:03 pm". */
export const clock = (t: string) => `${Number(t.slice(0, 2)) % 12 || 12}${t.slice(2)} ${t < "12" ? "am" : "pm"}`;

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

/** The next prayer still to begin today, or tomorrow's Fajr. Sunrise is not a prayer. */
export function nextPrayer(days: PrayerDay[], now = londonNow()) {
  const i = days.findIndex((d) => d.date === now.date);
  if (i < 0) return null;
  const later = days[i]!.times.find((t) => t.name !== "Sunrise" && t.begins > now.time);
  if (later) return { ...later, inMinutes: minutes(later.begins) - minutes(now.time) };
  const fajr = days[i + 1]?.times.find((t) => t.name === "Fajr");
  return fajr ? { ...fajr, inMinutes: 1440 - minutes(now.time) + minutes(fajr.begins) } : null;
}
