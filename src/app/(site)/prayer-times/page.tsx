import { AppealBand, infoMetadata, PageHead } from "@/components/blocks";
import { MonthTable, TodayPrayers } from "@/components/prayer-times";
import { getContent } from "@/lib/store";
import { getTimetable } from "@/lib/timetable";

export const generateMetadata = async () => infoMetadata((await getContent()).prayer, "/prayer-times");

export default async function Page() {
  const { prayer } = await getContent();
  const days = await getTimetable(prayer.timetable);
  return (
    <main id="main">
      <PageHead title={prayer.title} intro={prayer.intro} />
      <div className="wrap page-body">
        <TodayPrayers days={days} />
        <MonthTable days={days} />
      </div>
      <AppealBand />
    </main>
  );
}
