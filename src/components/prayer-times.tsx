"use client";
import { useEffect, useState } from "react";
import { site, type PrayerDay } from "@/content/site";
import { clock, londonNow, nextPrayer } from "@/lib/prayer";

function useLondonNow() {
  const [now, setNow] = useState<ReturnType<typeof londonNow> | null>(null);
  useEffect(() => {
    const tick = () => setNow(londonNow());
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** Today's times with the next prayer marked. Renders nothing until the timetable covers today. */
export function TodayPrayers({ days }: { days: PrayerDay[] }) {
  const now = useLondonNow();
  const today = now && days.find((d) => d.date === now.date);
  if (!now || !today) return null;
  const next = nextPrayer(days, now);
  return (
    <div className="today">
      {next && (
        <p>{next.name} begins in {Math.floor(next.inMinutes / 60) > 0 && `${Math.floor(next.inMinutes / 60)} hr `}{next.inMinutes % 60} min</p>
      )}
      <ul>
        {today.times.map((t) => (
          <li key={t.name} aria-current={next?.name === t.name && t.begins > now.time ? "time" : undefined}>
            <span>{t.name}</span><strong>{clock(t.begins)}</strong>{t.iqamah && <span>Iqamah {clock(t.iqamah)}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MonthTable({ days }: { days: PrayerDay[] }) {
  const months = [...new Set(days.map((d) => d.date.slice(0, 7)))];
  const now = useLondonNow();
  const [picked, setPicked] = useState("");
  const month = picked || (now && months.includes(now.date.slice(0, 7)) ? now.date.slice(0, 7) : months[0]!);
  const name = (m: string) => new Date(`${m}-01T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return (
    <>
      <div className="table-tools">
        <label className="field">Month
          <select value={month} onChange={(e) => setPicked(e.target.value)}>{months.map((m) => <option key={m} value={m}>{name(m)}</option>)}</select>
        </label>
        <button type="button" className="button outline" onClick={() => window.print()}>Print timetable</button>
      </div>
      <div className="table-scroll" tabIndex={0} role="region" aria-label={`Timetable for ${name(month)}`}>
        <table>
          <caption>Smaller times are iqamah.</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Hijri</th>{site.prayers.map((p) => <th scope="col" key={p}>{p}</th>)}<th scope="col">Midnight</th></tr></thead>
          <tbody>
            {days.filter((d) => d.date.startsWith(month)).map((d) => (
              <tr key={d.date} aria-current={d.date === now?.date ? "date" : undefined}>
                <th scope="row">{Number(d.date.slice(8))}</th><td>{d.hijri}</td>
                {site.prayers.map((p) => {
                  const t = d.times.find((x) => x.name === p);
                  return <td key={p}>{t && clock(t.begins)}{t?.iqamah && <small>{clock(t.iqamah)}</small>}</td>;
                })}
                <td>{clock(d.midnight)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
