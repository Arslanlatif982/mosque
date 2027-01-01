"use client";
import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Check, ChevronRight, ExternalLink, FileText, ImagePlus, Plus, Trash2, Video as VideoIcon } from "lucide-react";
import { save } from "@/app/admin/actions";
import type { Photo, Video } from "@/content/schema";
import type { Field } from "@/lib/fields";
import { parseTimetableFile } from "@/lib/timetable-file";
import { Preview } from "./preview";
import { addFile, addPhoto, addVideo } from "./upload";

type Item = Record<string, unknown>;
type Page = { path: string; title: string };
const Shared = createContext<{ issues: Record<string, string>; clear: (path: string) => void; show: (path: string) => void; busy: (by: 1 | -1) => void }>({ issues: {}, clear: () => {}, show: () => {}, busy: () => {} });

/** List items get a private id so that moving one keeps its place in the form. The server drops it. */
let count = 0;
const tag = <T extends object>(x: T): T & { _id: number } => ({ ...x, _id: ++count });
function tagAll(fields: Field[], value: Item): Item {
  const out = { ...value };
  for (const f of fields) {
    if (f.kind === "list") out[f.key] = (value[f.key] as Item[]).map((x) => tag(tagAll(f.fields!, x)));
    else if (f.kind === "group") out[f.key] = tagAll(f.fields!, value[f.key] as Item);
    else if (f.kind === "photos" || f.kind === "videos") out[f.key] = (value[f.key] as Item[]).map(tag);
  }
  return out;
}
function blank(f: Field): unknown {
  if (f.kind === "group") return Object.fromEntries(f.fields!.map((x) => [x.key, blank(x)]));
  if (["list", "photos", "videos", "lines", "numbers"].includes(f.kind)) return [];
  if (f.key === "linkLabel") return "Read more";
  if (f.kind === "toggle") return f.key !== "team" && f.key !== "mosque";
  return ["photo", "video", "number"].includes(f.kind) ? null : "";
}
const slugify = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[’'\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-$/, "");
const swap = <T,>(list: T[], i: number, by: number) => {
  const next = [...list];
  [next[i], next[i + by]] = [next[i + by]!, next[i]!];
  return next;
};

export function Editor({ section, title, about, view, parts, fields, initial, version, pages }: {
  section: string; title: string; about: string; view: string; parts?: { title: string; keys: string[] }[]; fields: Field[]; initial: Item; version: string; pages: Page[];
}) {
  const [value, setValue] = useState(() => tagAll(fields, initial));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null);
  const [issues, setIssues] = useState<Record<string, string>>({});
  const [refused, setRefused] = useState(0);
  const [saves, setSaves] = useState(0);
  const [shown, setShown] = useState(view);
  const [tab, setTab] = useState(0);
  const groups = parts ?? [{ title: "", keys: fields.map((f) => f.key) }];
  const known = useRef(version);
  const form = useRef<HTMLFormElement>(null);
  const edits = useRef(0);

  useEffect(() => {
    if (!dirty && !uploads) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty, uploads]);

  useEffect(() => {
    if (!refused) return;
    // Waits a moment, because a closed item with a problem opens first.
    const id = setTimeout(() => {
      const first = form.current?.querySelector<HTMLElement>(".has-issue");
      const target = form.current?.querySelector<HTMLElement>("[aria-invalid]") ?? first?.querySelector<HTMLElement>("input, textarea, button");
      (target ?? first)?.scrollIntoView({ block: "center" });
      target?.focus({ preventScroll: true });
    }, 60);
    return () => clearTimeout(id);
  }, [refused]);

  const change = (next: Item | ((v: Item) => Item)) => {
    edits.current++;
    setValue(next);
    setDirty(true);
    setNotice(null);
  };

  /** A corrected field loses its red mark straight away. */
  const clear = (path: string) =>
    setIssues((now) => {
      const left = Object.entries(now).filter(([k]) => k !== path && !k.startsWith(`${path}.`));
      return left.length === Object.keys(now).length ? now : Object.fromEntries(left);
    });

  async function submit() {
    if (saving || uploads) return;
    setSaving(true);
    setNotice(null);
    const at = edits.current;
    try {
      const result = await save(section, value, known.current);
      if (result.ok) {
        known.current = result.version;
        if (edits.current === at) setDirty(false);
        setIssues({});
        // Once a new post or page is public, its address stays put when the heading changes.
        setValue((v) => (Array.isArray(v.items) ? { ...v, items: (v.items as Item[]).map((x) => ({ ...x, _new: false })) } : v));
        setSaves((n) => n + 1);
        setNotice({ ok: true, message: "Saved. The website is updated." });
      } else {
        setIssues(result.issues ?? {});
        if (result.issues) {
          const first = Object.keys(result.issues)[0]!.split(".")[0]!;
          setTab((now) => (groups[now]!.keys.some((k) => Object.keys(result.issues!).some((i) => i.split(".")[0] === k)) ? now : Math.max(0, groups.findIndex((g) => g.keys.includes(first)))));
          setRefused((n) => n + 1);
        }
        setNotice({ ok: false, message: result.message });
      }
    } catch {
      setNotice({ ok: false, message: "Nothing is saved yet. Check your connection and try again. If you were logged out, log in from a new tab first." });
    }
    setSaving(false);
  }

  const marked = (keys: string[]) => Object.keys(issues).some((i) => keys.includes(i.split(".")[0]!));
  return (
    <Shared value={{ issues, clear, show: setShown, busy: (by) => setUploads((n) => n + by) }}>
      <div className="editor">
        <form ref={form} noValidate onSubmit={(e) => { e.preventDefault(); void submit(); }}>
          <header className="page-title">
            <div>
              <h1>{title}</h1>
              <p>{about}</p>
            </div>
            <a className="button outline small" href={shown} target="_blank">Open page<ExternalLink size={16} aria-hidden /></a>
          </header>
          <datalist id="site-pages">{pages.map((p) => <option key={p.path} value={p.path}>{p.title}</option>)}</datalist>
          {groups.length > 1 && (
            <div className="tabs" role="group" aria-label="Parts of this page">
              {groups.map((g, i) => (
                <button type="button" key={g.title} aria-pressed={i === tab} className={marked(g.keys) ? "marked" : undefined} onClick={() => setTab(i)}>{g.title}</button>
              ))}
            </div>
          )}
          {groups.map((g, i) => (
            <div key={i} className="sheet fields" hidden={i !== tab}>
              <Fields fields={fields.filter((f) => g.keys.includes(f.key))} value={value} path="" change={change} />
            </div>
          ))}
          <div className="save-bar">
            <p role="status" className={notice ? (notice.ok ? "saved" : "error") : undefined}>
              {notice?.ok && <Check size={18} aria-hidden />}
              {notice?.message ?? (dirty ? "You have changes that are not saved." : "Everything is saved.")}
            </p>
            <button className="button gold" disabled={saving || uploads > 0 || !dirty}>{saving ? "Saving…" : uploads ? "Waiting for the upload…" : "Save changes"}</button>
          </div>
        </form>
        <Preview path={shown} saves={saves} dirty={dirty} />
      </div>
    </Shared>
  );
}

type Change = (next: Item | ((v: Item) => Item)) => void;

function Fields({ fields, value, path, change }: { fields: Field[]; value: Item; path: string; change: Change }) {
  const { clear } = useContext(Shared);
  return fields.map((f) => (
    <FieldInput
      key={f.key}
      field={f}
      value={value[f.key]}
      path={path + f.key}
      change={(next) => {
        // Groups and lists clear the marks of their own fields.
        if (f.kind !== "group" && f.kind !== "list") clear(path + f.key);
        if (f.key === "title" && value._new) clear(`${path}slug`);
        change((v) => {
        const now = typeof next === "function" ? (next as (x: unknown) => unknown)(v[f.key]) : next;
        const out = { ...v, [f.key]: now };
        // A new item's web address follows its heading until someone edits the address.
        if (f.key === "title" && fields.some((x) => x.kind === "slug") && v._new && v.slug === slugify(String(v.title ?? ""))) out.slug = slugify(String(now));
        return out;
        });
      }}
    />
  ));
}

function Issue({ path }: { path: string }) {
  const { issues } = useContext(Shared);
  return issues[path] ? <span className="error">{issues[path]}</span> : null;
}

function FieldInput({ field: f, value, path, change }: { field: Field; value: unknown; path: string; change: (next: unknown) => void }) {
  const { issues } = useContext(Shared);
  const id = useId();
  const bad = Object.keys(issues).some((k) => k === path || k.startsWith(`${path}.`));
  const label = `${f.label}${f.optional && !["photo", "video", "formatted"].includes(f.kind) ? " (optional)" : ""}`;
  const help = f.help && <small id={`${id}-help`}>{f.help}</small>;
  const common = { id, "aria-invalid": Boolean(issues[path]) || undefined, "aria-describedby": f.help ? `${id}-help` : undefined };
  const set = (e: { target: { value: string } }) => change(e.target.value);

  if (f.kind === "toggle")
    return <label className="switch"><input type="checkbox" role="switch" checked={Boolean(value)} onChange={(e) => change(e.target.checked)} />{f.label}</label>;

  if (f.kind === "group" || ["list", "photos", "videos", "photo", "video", "file", "timetable"].includes(f.kind))
    return (
      <fieldset className={`block${bad ? " has-issue" : ""}`}>
        <legend>{label}</legend>
        {help}
        <Issue path={path} />
        {f.kind === "group" && <div className="fields"><Fields fields={f.fields!} value={value as Item} path={`${path}.`} change={change as Change} /></div>}
        {f.kind === "list" && <List field={f} items={value as (Item & { _id: number })[]} path={path} change={change} />}
        {(f.kind === "photos" || f.kind === "videos") && <Files kind={f.kind} items={value as Item[]} path={path} change={change} />}
        {(f.kind === "photo" || f.kind === "video") && (
          <Files kind={f.kind === "photo" ? "photos" : "videos"} single items={value ? [value as Item] : []} path={path} change={(next) => change((v: unknown) => (next as (x: Item[]) => Item[])(v ? [v as Item] : []).at(-1) ?? null)} />
        )}
        {f.kind === "timetable" && <Timetable rows={value as string[][]} change={change} />}
        {f.kind === "file" && (
          <div className="row">
            <a className="current-file" href={value as string} target="_blank"><FileText size={20} aria-hidden />Open the current file</a>
            <Upload label="Choose another PDF" accept="application/pdf" add={async (file, step) => change(await addFile(file, step))} />
          </div>
        )}
      </fieldset>
    );

  return (
    <div className={`field${bad ? " has-issue" : ""}`}>
      <label htmlFor={id}>{label}</label>
      {help}
      {f.kind === "text" && <input {...common} value={value as string} onChange={set} />}
      {f.kind === "link" && <input {...common} value={value as string} onChange={set} list="site-pages" placeholder="Choose a page, or paste a link" autoCapitalize="none" spellCheck={false} />}
      {f.kind === "date" && <input {...common} type="date" value={value as string} onChange={set} />}
      {f.kind === "slug" && <div className="prefixed"><span>{f.prefix}</span><input {...common} value={value as string} onChange={set} autoCapitalize="none" spellCheck={false} /></div>}
      {f.kind === "number" && <input {...common} type="number" inputMode="decimal" value={(value as number | null) ?? ""} onChange={(e) => change(e.target.value === "" ? null : Number(e.target.value))} />}
      {f.kind === "numbers" && <Split {...common} value={value as number[]} join=", " parse={(s) => s.split(",").map((x) => x.trim()).filter(Boolean).map(Number)} change={change} />}
      {f.kind === "lines" && <Split {...common} rows={Math.min(18, (value as string[]).length + 1)} value={value as string[]} join={"\n"} parse={(s) => s.split("\n").map((x) => x.trim()).filter(Boolean)} change={change} />}
      {f.kind === "long" && <textarea {...common} rows={3} value={value as string} onChange={set} />}
      {f.kind === "formatted" && <Formatted common={common} value={value as string} change={change} />}
      <Issue path={path} />
      {(f.kind === "numbers" || f.kind === "lines") && [...new Set(Object.keys(issues).filter((k) => k.startsWith(`${path}.`)).map((k) => issues[k]))].map((m) => <span className="error" key={m}>{m}</span>)}
    </div>
  );
}

/** Keeps what was typed, and passes on the separate values. */
function Split<T>({ value, join, parse, change, rows, ...rest }: { value: T[]; join: string; parse: (s: string) => T[]; change: (v: T[]) => void; rows?: number; id: string }) {
  const [text, setText] = useState(value.join(join));
  const update = (e: { target: { value: string } }) => {
    setText(e.target.value);
    change(parse(e.target.value));
  };
  return rows ? <textarea {...rest} rows={rows} value={text} onChange={update} /> : <input {...rest} value={text} onChange={update} />;
}

/** Text with headings, lists and links. The buttons write the marks, so nobody has to learn them. */
function Formatted({ common, value, change }: { common: { id: string }; value: string; change: (v: string) => void }) {
  const box = useRef<HTMLTextAreaElement>(null);
  const edit = (how: (chosen: string) => string, wholeLines = false) => {
    const el = box.current!;
    let { selectionStart: a, selectionEnd: b } = el;
    if (wholeLines) {
      a = value.lastIndexOf("\n", a - 1) + 1;
      b = value.indexOf("\n", b) < 0 ? value.length : value.indexOf("\n", b);
    }
    const text = how(value.slice(a, b));
    change(value.slice(0, a) + text + value.slice(b));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a, a + text.length);
    });
  };
  return (
    <div className="formatted">
      <div className="toolbar" role="group" aria-label="Format the chosen text">
        <button type="button" onClick={() => edit((s) => `## ${s.replace(/^#+ /, "") || "Heading"}`, true)}>Heading</button>
        <button type="button" onClick={() => edit((s) => `**${s || "bold text"}**`)}>Bold</button>
        <button type="button" onClick={() => edit((s) => (s || "List item").split("\n").map((l) => (l ? `- ${l.replace(/^- /, "")}` : l)).join("\n"), true)}>List</button>
        <button type="button" onClick={() => edit((s) => `[${s || "link text"}](/contact)`)}>Link</button>
      </div>
      <textarea {...common} ref={box} rows={Math.min(22, Math.max(5, Math.ceil(value.length / 75) + (value.match(/\n/g)?.length ?? 0)))} value={value} onChange={(e) => change(e.target.value)} />
      <small>Leave an empty line between paragraphs. Inside a link, the round brackets hold the address.</small>
    </div>
  );
}

function ItemTools({ name, first, last, move, remove }: { name: string; first: boolean; last: boolean; move: (by: 1 | -1) => void; remove: () => void }) {
  return (
    <span className="item-tools">
      <button type="button" disabled={first} onClick={() => move(-1)} aria-label={`Move ${name} up`}><ArrowUp size={17} aria-hidden /></button>
      <button type="button" disabled={last} onClick={() => move(1)} aria-label={`Move ${name} down`}><ArrowDown size={17} aria-hidden /></button>
      <button type="button" onClick={remove} aria-label={`Remove ${name}`}><Trash2 size={17} aria-hidden /></button>
    </span>
  );
}

/** A small picture and a second line, so that items are easy to tell apart. */
const picture = (x: Item) => {
  const photo = (x.photo ?? (x.photos as Item[] | undefined)?.[0]) as Photo | null | undefined;
  const video = (x.video ?? (x.videos as Item[] | undefined)?.[0]) as Video | null | undefined;
  return photo?.src ?? video?.poster ?? null;
};
const detail = (x: Item) => String(x.role || x.summary || x.description || (x.children as Item[] | undefined)?.map((c) => c.title).join(", ") || x.link || x.intro || "").slice(0, 120);

function List({ field: f, items, path, change }: { field: Field; items: (Item & { _id: number })[]; path: string; change: (next: unknown) => void }) {
  const { issues, clear, show } = useContext(Shared);
  const prefix = f.fields!.find((x) => x.kind === "slug")?.prefix;
  const [open, setOpen] = useState<number[]>([]);
  const bad = items.filter((_, i) => Object.keys(issues).some((k) => k.startsWith(`${path}.${i}.`))).map((x) => x._id).join();
  useEffect(() => {
    if (bad) setOpen((o) => [...new Set([...o, ...bad.split(",").map(Number)])]);
  }, [bad]);
  const update = (how: (v: typeof items) => typeof items) => change((v: unknown) => how(v as typeof items));
  const add = () => {
    clear(path);
    const item = tag({ ...Object.fromEntries(f.fields!.map((x) => [x.key, blank(x)])), _new: true }) as Item & { _id: number };
    update((v) => (f.addFirst ? [item, ...v] : [...v, item]));
    setOpen((o) => [...o, item._id]);
  };
  const button = <button type="button" className="button outline small" onClick={add}><Plus size={17} aria-hidden />Add a {f.noun}</button>;
  return (
    <>
      {f.addFirst && button}
      {items.length > 0 && (
        <ol className="items">
          {items.map((item, i) => {
            const here = `${path}.${i}.`;
            const shown = open.includes(item._id);
            const name = String(item[f.titleKey!] || `New ${f.noun}`);
            return (
              <li key={item._id}>
                <div className="item-head">
                  <button type="button" className="item-name" aria-expanded={shown} onClick={() => {
                    setOpen((o) => (o.includes(item._id) ? o.filter((x) => x !== item._id) : [...o, item._id]));
                    if (prefix && !shown && !item._new) show(String(item.link || prefix + String(item.slug)));
                  }}>
                    <ChevronRight size={18} aria-hidden />
                    {picture(item) && <img src={picture(item)!} alt="" loading="lazy" />}
                    <span>{name}{detail(item) && <small>{detail(item)}</small>}</span>
                  </button>
                  <ItemTools name={name} first={i === 0} last={i === items.length - 1} move={(by) => { clear(path); update((v) => swap(v, i, by)); }} remove={() => { clear(path); update((v) => v.filter((x) => x._id !== item._id)); }} />
                </div>
                {shown && <div className="fields"><Fields fields={f.fields!} value={item} path={here} change={(next) => update((v) => v.map((x) => (x._id === item._id ? ((next as (y: Item) => Item)(x) as typeof x) : x)))} /></div>}
              </li>
            );
          })}
        </ol>
      )}
      {!f.addFirst && button}
    </>
  );
}

function Files({ kind, items, path, change, single = false }: { kind: "photos" | "videos"; items: Item[]; path: string; change: (next: unknown) => void; single?: boolean }) {
  const isPhoto = kind === "photos";
  const update = (how: (v: Item[]) => Item[]) => change((v: unknown) => how(v as Item[]));
  const noun = isPhoto ? "photo" : "video";
  const textKey = isPhoto ? "alt" : "title";
  const at = (x: Item) => (v: Item) => (x._id ? v._id === x._id : v.src === x.src);
  return (
    <>
      {items.length > 0 && (
        <ul className={single ? "files single" : "files"}>
          {items.map((x, i) => (
            <li key={String(x._id ?? x.src)}>
              {isPhoto ? <img src={(x as Photo).src} alt="" loading="lazy" /> : <video src={(x as Video).src} poster={(x as Video).poster ?? undefined} preload={(x as Video).poster ? "none" : "metadata"} controls />}
              <label className="field">
                {isPhoto ? "What the photo shows" : "Title below the video"}
                <input value={String(x[textKey])} onChange={(e) => update((v) => v.map((y) => (at(x)(y) ? { ...y, [textKey]: e.target.value } : y)))} />
              </label>
              <Issue path={single ? `${path}.src` : `${path}.${i}.src`} />
              {single ? (
                <button type="button" className="plain" onClick={() => update(() => [])}>Remove this {noun}</button>
              ) : (
                <ItemTools name={`${noun} ${i + 1}`} first={i === 0} last={i === items.length - 1} move={(by) => update((v) => swap(v, i, by))} remove={() => update((v) => v.filter((y) => !at(x)(y)))} />
              )}
            </li>
          ))}
        </ul>
      )}
      <Upload
        icon={isPhoto ? <ImagePlus size={22} aria-hidden /> : <VideoIcon size={22} aria-hidden />}
        label={single ? (items.length ? `Choose another ${noun}` : `Add a ${noun}`) : `Add ${kind}`}
        accept={isPhoto ? "image/jpeg,image/png,image/webp,image/gif" : "video/mp4,video/webm"}
        multiple={!single}
        add={async (file, step) => {
          const added = tag(await (isPhoto ? addPhoto(file, step) : addVideo(file, step)));
          update((v) => (single ? [added] : [...v, added]));
        }}
      />
    </>
  );
}

function Timetable({ rows, change }: { rows: string[][]; change: (next: unknown) => void }) {
  const day = (r: string[]) => new Date(`${r[0]}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <p>{rows.length ? `Your file covers ${rows.length} days, from ${day(rows[0]!)} to ${day(rows.at(-1)!)}.` : "No file added yet."}</p>
      <ol className="steps">
        <li><a href="/admin/timetable" download>Download this year’s times</a> and open the file in Excel or Google Sheets.</li>
        <li>Change the times and dates. Keep the columns in the same order.</li>
        <li>Save it as CSV and add it here. It replaces the file you added before.</li>
      </ol>
      <div className="row">
        <Upload label="Add a timetable (CSV)" accept=".csv,text/csv" add={async (file) => change(parseTimetableFile(await file.text()))} />
        {rows.length > 0 && <button type="button" className="plain" onClick={() => change([])}>Remove your timetable</button>}
      </div>
    </>
  );
}

function Upload({ label, icon, accept, multiple, add }: { label: ReactNode; icon?: ReactNode; accept: string; multiple?: boolean; add: (file: File, step: (s: string) => void) => Promise<void> }) {
  const { busy } = useContext(Shared);
  const [step, setStep] = useState("");
  const [over, setOver] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  async function take(files: File[]) {
    if (!files.length || step) return;
    setProblems([]);
    busy(1);
    for (const file of multiple ? files : files.slice(0, 1)) {
      try {
        await add(file, setStep);
      } catch (e) {
        setProblems((p) => [...p, `${file.name}: ${(e as Error).message}`]);
      }
    }
    setStep("");
    busy(-1);
  }
  const percent = /(\d+)%$/.exec(step)?.[1];
  return (
    <div className={icon ? "upload drop" : "upload"}>
      <label
        className={`${icon ? "drop-area" : "button outline small"}${step ? " off" : ""}${over ? " over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void take([...e.dataTransfer.files]); }}
      >
        {icon}
        <span><strong>{label}</strong>{icon && <small>{multiple ? "Choose files, or drop them here" : "Choose a file, or drop it here"}</small>}</span>
        <input type="file" accept={accept} multiple={multiple} disabled={Boolean(step)} onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; void take(files); }} />
      </label>
      <span role="status">{step}</span>
      {percent && <progress value={Number(percent)} max={100} aria-label="Upload" />}
      {problems.map((p) => <span role="alert" className="error" key={p}>{p}</span>)}
    </div>
  );
}
