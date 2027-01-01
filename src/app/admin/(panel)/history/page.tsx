import { NoticeForm } from "@/components/admin/notice-form";
import { sectionInfo } from "@/content/schema";
import { requireUser } from "@/lib/auth";
import { earlierVersions } from "@/lib/store";
import { restore } from "../../actions";

export default async function Page() {
  await requireUser();
  const versions = await earlierVersions();
  return (
    <>
      <h1>Earlier versions</h1>
      <p>Each time someone saves, the version before it is kept here. Putting one back is also saved, so you can undo that too.</p>
      {versions.length === 0 && <p>Nothing has been changed yet.</p>}
      <ul className="versions">
        {versions.map((v) => (
          <li key={v.id}>
            <p><strong>{sectionInfo[v.key]?.title ?? v.key}</strong>, as it was before {v.user} saved on {new Date(v.at).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" })}</p>
            <NoticeForm action={restore} button="Put this back" busy="Putting back…" confirm>
              <input type="hidden" name="id" value={v.id} />
            </NoticeForm>
          </li>
        ))}
      </ul>
    </>
  );
}
