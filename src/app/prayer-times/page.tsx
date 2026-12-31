import type { Metadata } from "next";
import { AppealBand, PageHead } from "@/components/blocks";
import { MonthTable, TodayPrayers } from "@/components/prayer-times";
import { getTimetable } from "@/lib/timetable";

export const metadata: Metadata = { title: "Prayer times", alternates: { canonical: "/prayer-times" } };

export const revalidate = 3600;

export default async function Page() {
  const days = await getTimetable();
  return (
    <main id="main">
      <PageHead title="Prayer times" intro="The five daily prayers in congregation, Friday Jumu’ah, and Eid prayers." />
      <div className="wrap page-body">
        <TodayPrayers days={days} />
        <MonthTable days={days} />
      </div>
      <AppealBand />
    </main>
  );
}
