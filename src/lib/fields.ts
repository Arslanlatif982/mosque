import { z } from "zod";
import { sections, type SectionKey } from "@/content/schema";

/** What the panel needs to know to show one field. */
export type Field = {
  key: string;
  kind: "text" | "long" | "formatted" | "link" | "number" | "numbers" | "toggle" | "date" | "slug" | "lines" | "photo" | "photos" | "video" | "videos" | "file" | "timetable" | "group" | "list";
  label: string;
  help?: string;
  optional?: boolean;
  noun?: string;
  titleKey?: string;
  addFirst?: boolean;
  prefix?: string;
  fields?: Field[];
};
type Node = { properties?: Record<string, Node>; items?: Node } & Omit<Field, "key" | "fields">;

const read = (node: Node): Field[] =>
  Object.entries(node.properties ?? {}).map(([key, n]) => {
    const { kind, label, help, optional, noun, titleKey, addFirst, prefix } = n;
    const inner = kind === "group" ? read(n) : kind === "list" ? read(n.items!) : undefined;
    return { key, kind, label, help, optional, noun, titleKey, addFirst, prefix, fields: inner };
  });

/** Turns a section's definition into the list of fields on its panel page. */
export const fieldsOf = (key: SectionKey) => read(z.toJSONSchema(sections[key], { io: "input", unrepresentable: "any" }) as unknown as Node);
