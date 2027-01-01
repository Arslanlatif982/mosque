import { requireUser } from "@/lib/auth";
import { londonNow } from "@/lib/prayer";
import { getContent } from "@/lib/store";
import { getTimetable } from "@/lib/timetable";
import { toCsv } from "@/lib/timetable-file";

/** This year's times as the website shows them, ready to open in a spreadsheet. */
export async function GET() {
  await requireUser();
  const year = londonNow().date.slice(0, 4);
  const days = (await getTimetable((await getContent()).prayer.timetable)).filter((d) => d.date.startsWith(year));
  return new Response(`\uFEFF${toCsv(days)}`, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="prayer-times-${year}.csv"`, "Cache-Control": "no-store" },
  });
}
