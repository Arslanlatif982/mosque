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
          <section>
            <h2>Today at the centre</h2>
            <iframe className="prayer-board" src={site.prayerBoard} title="Today’s prayer and iqamah times at Inverclyde Muslim Centre" />
            <p>
              Times not showing? <a href={site.prayerBoard} target="_blank" rel="noreferrer">Open today’s times on Masjidbox</a> or call <a href={site.phoneHref}>{site.phone}</a>.
            </p>
          </section>
        )}
      </div>
      <AppealBand />
    </main>
  );
}
