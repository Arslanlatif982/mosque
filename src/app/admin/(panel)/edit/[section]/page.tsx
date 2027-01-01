import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/editor";
import { isSection, sectionInfo, sitePages } from "@/content/schema";
import { requireUser } from "@/lib/auth";
import { fieldsOf } from "@/lib/fields";
import { getContent, versionOf } from "@/lib/store";

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  await requireUser();
  const { section } = await params;
  if (!isSection(section)) notFound();
  const content = await getContent();
  const info = sectionInfo[section];
  return (
    <Editor
      key={section}
      section={section}
      title={info.title}
      about={info.about}
      view={info.view}
      parts={info.parts}
      fields={fieldsOf(section)}
      initial={content[section] as Record<string, unknown>}
      version={versionOf(content[section])}
      pages={sitePages(content)}
    />
  );
}
