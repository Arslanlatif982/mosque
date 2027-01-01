import { History } from "lucide-react";
import { NoticeForm } from "@/components/admin/notice-form";
import { PageTitle, when } from "@/components/admin/page-title";
import { isSection, sectionInfo } from "@/content/schema";
import { requireUser } from "@/lib/auth";
import { backend } from "@/lib/backend";
import { restore } from "../../actions";

export default async function Page() {
  await requireUser();
  const versions = await backend().history(60);
  return (
    <>
      <PageTitle title="Earlier versions">Each save keeps the version before it. Putting one back is also a save, so you can undo that too.</PageTitle>
      {versions.length === 0 ? (
        <div className="sheet empty"><History size={36} aria-hidden /><p>Nothing has been changed yet.</p></div>
      ) : (
        <ul className="versions sheet">
          {versions.map((v) => (
            <li key={v.id}>
              <p><strong>{isSection(v.key) ? sectionInfo[v.key].title : v.key}</strong><small>As it was before {v.user} saved on {when(v.at)}</small></p>
              <NoticeForm action={restore} button="Put this back" busy="Putting back…" confirm>
                <input type="hidden" name="id" value={v.id} />
              </NoticeForm>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
