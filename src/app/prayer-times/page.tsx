import type { Metadata } from "next";
import { AppealBand, PageHead } from "@/components/blocks";
import { MonthTable, TodayPrayers } from "@/components/prayer-times";
import { site } from "@/content/site";

export const metadata: Metadata = { title: "Prayer times", alternates: { canonical: "/prayer-times" } };

export default function Page() {
  return (
    <main id="main">
      <PageHead title="Prayer times" intro="The five daily prayers in congregation, Friday Jumu’ah, and Eid prayers." />
      <div className="wrap page-body">
        {site.timetable.length ? (
          <>
            <TodayPrayers />
            <MonthTable />
          </>
        ) : (
          <div className="card notice">
            <h2>Our timetable is being added</h2>
            <p>For today’s prayer and iqamah times, call <a href={site.phoneHref}>{site.phone}</a> or ask in our <a href={site.whatsapp} target="_blank" rel="noreferrer">WhatsApp community</a>.</p>
          </div>
        )}
      </div>
      <AppealBand />
    </main>
  );
}
