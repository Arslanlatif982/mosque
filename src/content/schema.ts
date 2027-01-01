import { z } from "zod";

/**
 * Everything that can be edited in the admin panel. This one definition checks what is saved,
 * gives the site its types, and tells the panel which fields to show.
 * The starting values are in defaults.json. Saved changes live in the server's data folder.
 */
type Options = { help?: string; optional?: boolean };
const field = <T extends z.ZodType>(schema: T, kind: string, label: string, o: Options = {}, extra: object = {}) =>
  schema.meta({ kind, label, help: o.help, optional: o.optional, ...extra });

const str = (max: number, o: Options) => {
  const s = z.string().trim().max(max, `Use ${max} characters or fewer`);
  return o.optional ? s : s.min(1, "Fill this in");
};
const text = (label: string, o: Options = {}) => field(str(300, o), "text", label, o);
const long = (label: string, o: Options = {}) => field(str(3000, o), "long", label, o);
const formatted = (label: string, o: Options = {}) => field(str(60_000, { optional: true }), "formatted", label, { ...o, optional: true });
const matching = (pattern: RegExp, message: string, kind: string, label: string, o: Options = {}) =>
  field(str(2000, o).refine((v) => v === "" || pattern.test(v), message), kind, label, o);
const web = (label: string, o: Options = {}) => matching(/^https:\/\/\S+$/, "Start the address with https://", "text", label, o);
const link = (label: string, o: Options = {}) =>
  matching(/^(\/(?!\/)|https:\/\/|mailto:|tel:)\S*$/, "Choose a page, or paste an address that starts with https://", "link", label, o);
const email = (label: string) => field(z.string().trim().max(255).email("Enter a valid email address"), "text", label);
const pounds = (label: string, o: Options = {}) => field(z.number("Enter a number").min(0, "Enter a positive number").max(100_000_000).nullable(), "number", label, { ...o, optional: true });
const toggle = (label: string) => field(z.boolean(), "toggle", label);
const slug = (prefix: string) =>
  field(z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use small letters, numbers and dashes only").max(80), "slug", "Web address", { help: "Changing this breaks links that people have already shared." }, { prefix });

const file = z.string().regex(/^\/(media|files|uploads)\/[A-Za-z0-9/_-]+\.[a-z0-9]+$/, "Upload the file again");
const photoShape = z.object({
  src: file,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().trim().max(300),
});
const videoShape = z.object({ src: file, poster: file.nullable(), title: z.string().trim().max(300) });
const photo = (label: string, o: Options = {}) => field(photoShape.nullable(), "photo", label, { ...o, optional: true });
const photos = (label: string, o: Options = {}) => field(z.array(photoShape).max(200), "photos", label, o);
const video = (label: string, o: Options = {}) => field(videoShape.nullable(), "video", label, { ...o, optional: true });
const videos = (label: string, o: Options = {}) => field(z.array(videoShape).max(50), "videos", label, o);

const lines = (label: string, o: Options = {}) => field(z.array(z.string().trim().min(1).max(300)).min(1, "Add at least one line").max(60), "lines", label, { help: "One per line.", ...o });
const list = <S extends z.ZodRawShape>(label: string, noun: string, shape: S, o: Options & { titleKey?: string } = {}) =>
  field(z.array(z.object(shape)).max(200), "list", label, o, { noun, titleKey: o.titleKey ?? "title" });
const group = <S extends z.ZodRawShape>(label: string, shape: S, o: Options = {}) => field(z.object(shape), "group", label, o);

const unique = (items: { slug: string }[], ctx: z.RefinementCtx, taken: string[] = []) =>
  items.forEach((x, i) => {
    if (taken.includes(x.slug)) ctx.addIssue({ code: "custom", path: [i, "slug"], message: "The website already uses this address. Choose another" });
    else if (items.findIndex((y) => y.slug === x.slug) < i) ctx.addIssue({ code: "custom", path: [i, "slug"], message: "Another item already uses this address" });
  });

/** Addresses with a page design of their own. */
export const fixedPaths = [
  "/", "/donate", "/mosque", "/future-mosque", "/services", "/about-us", "/muslim-burial-area", "/media",
  "/prayer-times", "/contact", "/official-imc-volunteering",
];
const reserved = [...fixedPaths.map((p) => p.slice(1)), "admin", "uploads", "files", "api", "volunteering", "donation-success", "donation-cancelled"];

const head = { title: text("Page heading"), intro: long("Introduction", { optional: true }) };
const body = formatted("Text");
const amount = z.number("Enter numbers only").int("Use whole pounds").min(1).max(100_000);

export const sections = {
  general: z.object({
    name: text("Name of the centre"),
    description: long("Short description", { help: "Search engines and link previews show this." }),
    address: text("Address"),
    phone: text("Phone"),
    email: email("Email"),
    map: web("Google Maps link"),
    whatsapp: web("WhatsApp community link"),
    facebook: web("Facebook page", { optional: true, help: "Appears in the footer once you add it." }),
    logo: photo("Logo", { help: "Leave empty to keep the current logo." }),
  }),
  menu: z.object({
    items: list("Menu", "menu item", {
      title: text("Name"),
      link: link("Goes to"),
      children: list("Items inside this one", "item", { title: text("Name"), link: link("Goes to") }, { help: "With items here, the name opens a small menu." }),
    }),
    footerHeading: text("Footer heading"),
    centreLinks: list("Footer links: The centre", "link", { title: text("Name"), link: link("Goes to") }),
    involvedLinks: list("Footer links: Get involved", "link", { title: text("Name"), link: link("Goes to") }, { help: "The WhatsApp and Facebook links are added by themselves." }),
  }),
  home: z.object({
    arches: photos("Three arch photos at the top", { help: "The first three are shown. The middle one is the largest." }),
    visit: text("Line before the address", { help: "The address follows this line." }),
    buildingTitle: text("New building heading"),
    welcomeTitle: text("Welcome heading"),
    welcomeText: formatted("Welcome text"),
    welcomePhoto: photo("Welcome photo"),
    servicesTitle: text("Services heading"),
    picturesTitle: text("Photo gallery heading"),
    pictures: photos("Photo gallery"),
  }),
  appeal: z.object({
    heading: text("Appeal heading"),
    intro: long("Appeal introduction"),
    button: text("Button on other pages"),
    amounts: field(z.array(amount).length(4, "Enter exactly four amounts"), "numbers", "Suggested amounts in pounds", { help: "Four amounts with commas between them." }),
    defaultAmount: field(amount, "number", "Amount already selected", { help: "Use one of the four amounts." }),
    future: group("New building fund", {
      title: text("Name"),
      raised: pounds("Raised so far, in pounds"),
      target: pounds("Target, in pounds"),
    }, { help: "The progress bar appears once both figures are filled in." }),
    general: group("General fund", { title: text("Name") }),
    video: video("Appeal video"),
    bank: group("Bank transfer details", {
      bank: text("Bank", { optional: true }),
      accountName: text("Account name", { optional: true }),
      accountNumber: matching(/^\d{8}$/, "An account number has 8 digits", "text", "Account number", { optional: true }),
      sortCode: matching(/^\d{2}-\d{2}-\d{2}$/, "Write the sort code like 12-34-56", "text", "Sort code", { optional: true }),
    }, { help: "Shown on the donation page once all four are filled in. Check every digit." }),
    exterior: photo("Main picture of the new building"),
    designsTitle: text("Designs heading"),
    designsText: long("Designs text"),
    designs: photos("Design pictures"),
    generalTitle: text("General fund heading"),
    generalText: long("General fund text"),
    achievedTitle: text("Achievement heading"),
    achievedText: long("Achievement text"),
    achievedLabel: text("Achievement link text"),
    achievedLink: link("Achievement link"),
    questions: list("Extra questions about giving", "question", { title: text("Question"), answer: formatted("Answer") }, { help: "Questions about monthly giving, bank transfer and giving anonymously are always shown." }),
    shareTitle: text("Share heading"),
  }).refine((v) => v.amounts.includes(v.defaultAmount), { path: ["defaultAmount"], message: "Use one of the four amounts" }),
  news: z.object({
    items: field(z.array(z.object({
      title: text("Heading"),
      slug: slug("/media/"),
      date: field(z.string().regex(/^(\d{4}-\d{2}-\d{2})?$/, "Choose a date"), "date", "Date", { optional: true }),
      summary: long("Summary"),
      linkLabel: text("Link text"),
      link: link("Send readers to another page instead", { optional: true, help: "Leave empty to give this post its own page." }),
      body,
      photos: photos("Photos"),
      videos: videos("Videos"),
    })).min(1, "Keep at least one post").max(500).superRefine((v, c) => unique(v, c)), "list", "Posts", { help: "The first three are on the home page. All of them are on the Media page." }, { noun: "post", titleKey: "title", addFirst: true }),
  }),
  services: z.object({
    ...head,
    items: list("Services", "service", { title: text("Name"), link: link("Goes to"), description: long("Description"), photo: photo("Photo") }, { help: "Also shown on the home page." }),
    body,
  }),
  people: z.object({
    items: list("People", "person", {
      name: text("Name"),
      role: text("Role", { optional: true }),
      photo: photo("Photo"),
      team: toggle("Show on About Us"),
      mosque: toggle("Show on the Mosque page"),
    }, { titleKey: "name" }),
  }),
  mosque: z.object({
    ...head,
    body,
    tiles: list("Pictures that open a page", "picture", { title: text("Name"), link: link("Goes to"), photo: photo("Photo") }),
    peopleTitle: text("People heading"),
    peopleText: formatted("People text"),
  }),
  future: z.object({ ...head, body, insideTitle: text("Heading above the design pictures") }),
  about: z.object({
    ...head,
    body,
    teamTitle: text("Team heading"),
    valuesTitle: text("Values heading"),
    valuesText: long("Values introduction"),
    values: list("Values", "value", { title: text("Name"), text: long("Text") }),
    photos: photos("Photos"),
  }),
  burial: z.object({
    ...head,
    body,
    photo: photo("Photo of the burial area"),
    photoCaption: text("Photo caption"),
    message: long("Quote"),
    messageFrom: text("Who the quote is from"),
    portrait: photo("Portrait"),
    arabic: text("Arabic line", { optional: true }),
    name: text("Name"),
    years: text("Years"),
    lifeTitle: text("Life story heading"),
    life: formatted("Life story"),
    sources: list("Sources", "source", { title: text("Name"), link: link("Address") }),
    funeralTitle: text("Funeral heading"),
    funeralText: long("Funeral text"),
    funeralItems: list("Funeral videos and photos", "video or photo", { caption: text("Caption"), video: video("Video"), photo: photo("Photo", { help: "Used when there is no video." }) }, { titleKey: "caption" }),
    centreTitle: text("At the centre heading"),
    centreText: long("At the centre text"),
    centreItems: list("At the centre videos", "video or photo", { caption: text("Caption"), video: video("Video"), photo: photo("Photo", { help: "Used when there is no video." }) }, { titleKey: "caption" }),
    centrePhotos: photos("At the centre photos"),
  }),
  media: z.object({ ...head, videos: videos("Videos"), photosTitle: text("Gallery heading"), photos: photos("Gallery") }),
  prayer: z.object({
    ...head,
    timetable: field(
      z.array(z.tuple([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.string().max(60)], z.string().regex(/^(\d{2}:\d{2})?$/)).refine((r) => r.length === 14)).max(800),
      "timetable", "Prayer timetable",
      { help: "Days you add here are shown first. For other days the website follows imcgreenock.co.uk, and repeats last year’s times when that page has none." },
    ),
  }),
  contact: z.object({ title: text("Page heading"), formTitle: text("Form heading") }),
  volunteer: z.object({
    ...head,
    body,
    areas: lines("Areas people can choose"),
    consents: lines("Statements people must agree to"),
    policy: field(file, "file", "Volunteer policy (PDF)"),
  }),
  pages: z.object({
    items: field(z.array(z.object({
      title: text("Heading"),
      slug: slug("/"),
      intro: long("Introduction", { optional: true }),
      body,
      videos: videos("Videos"),
      button: group("Button", { label: text("Words on the button", { optional: true }), link: link("Goes to", { optional: true }) }, { help: "Shown once both are filled in." }),
      photos: photos("Photos"),
      appeal: toggle("Show the new building appeal at the bottom"),
    })).max(200).superRefine((v, c) => unique(v, c, reserved)), "list", "Pages", { help: "A new page appears in the menu only after you add it under Menu and footer." }, { noun: "page", titleKey: "title" }),
  }),
};

export type SectionKey = keyof typeof sections;
export type Content = { [K in SectionKey]: z.infer<(typeof sections)[K]> };
export type Photo = z.infer<typeof photoShape>;
export type Video = z.infer<typeof videoShape>;
export type Post = Content["news"]["items"][number];
export const isSection = (key: string): key is SectionKey => Object.hasOwn(sections, key);

type Part = { title: string; keys: string[] };
type Info = { title: string; about: string; view: string; group: "Main" | "Pages" | "Whole site"; parts?: Part[] };
/** Order and names in the panel, the page each section appears on, and the tabs that long sections are split into. */
export const sectionInfo: Record<SectionKey, Info> = {
  appeal: {
    title: "New building appeal", about: "What people see when they decide to give.", view: "/donate", group: "Main",
    parts: [
      { title: "Appeal", keys: ["heading", "intro", "button", "video"] },
      { title: "Money", keys: ["amounts", "defaultAmount", "future", "general", "bank"] },
      { title: "Pictures", keys: ["exterior", "designsTitle", "designsText", "designs"] },
      { title: "Rest of the page", keys: ["generalTitle", "generalText", "achievedTitle", "achievedText", "achievedLabel", "achievedLink", "questions", "shareTitle"] },
    ],
  },
  news: { title: "News posts", about: "Updates for the home page and the Media page.", view: "/media", group: "Main" },
  home: {
    title: "Home page", about: "The first page visitors see.", view: "/", group: "Pages",
    parts: [
      { title: "Top", keys: ["arches", "visit", "buildingTitle"] },
      { title: "Welcome", keys: ["welcomeTitle", "welcomeText", "welcomePhoto"] },
      { title: "Services and photos", keys: ["servicesTitle", "picturesTitle", "pictures"] },
    ],
  },
  mosque: { title: "Mosque", about: "The centre, its buildings and the people behind it.", view: "/mosque", group: "Pages", parts: [{ title: "Wording", keys: ["title", "intro", "body"] }, { title: "Pictures", keys: ["tiles"] }, { title: "People", keys: ["peopleTitle", "peopleText"] }] },
  future: { title: "Future mosque", about: "The pictures on this page are under New building appeal.", view: "/future-mosque", group: "Pages" },
  services: { title: "Services", about: "What the centre offers, here and on the home page.", view: "/services", group: "Pages" },
  burial: {
    title: "Burial area", about: "The burial area story, Dr Yaqub Zaki’s life and the funeral.", view: "/muslim-burial-area", group: "Pages",
    parts: [
      { title: "Story", keys: ["title", "intro", "body", "photo", "photoCaption", "message", "messageFrom"] },
      { title: "Life story", keys: ["portrait", "arabic", "name", "years", "lifeTitle", "life", "sources"] },
      { title: "Funeral", keys: ["funeralTitle", "funeralText", "funeralItems"] },
      { title: "At the centre", keys: ["centreTitle", "centreText", "centreItems", "centrePhotos"] },
    ],
  },
  media: { title: "Media", about: "Videos and the photo gallery. News posts have their own section.", view: "/media", group: "Pages" },
  about: {
    title: "About us", about: "The centre’s story, team and values.", view: "/about-us", group: "Pages",
    parts: [
      { title: "Story", keys: ["title", "intro", "body"] },
      { title: "Team and values", keys: ["teamTitle", "valuesTitle", "valuesText", "values"] },
      { title: "Photos", keys: ["photos"] },
    ],
  },
  prayer: { title: "Prayer times", about: "The timetable and the words above it.", view: "/prayer-times", group: "Pages" },
  contact: { title: "Contact page", about: "Headings on the page. The address and phone are under Contact details.", view: "/contact", group: "Pages" },
  volunteer: { title: "Volunteering", about: "The volunteer page and the choices on its form.", view: "/official-imc-volunteering", group: "Pages", parts: [{ title: "Wording", keys: ["title", "intro", "body"] }, { title: "Form", keys: ["areas", "consents", "policy"] }] },
  pages: { title: "Other pages", about: "Classes, food programmes, privacy policy and any page you add.", view: "/children-classes", group: "Pages" },
  general: { title: "Contact details", about: "Address, phone, email and social links, used across the website.", view: "/contact", group: "Whole site" },
  menu: { title: "Menu and footer", about: "The links at the top and bottom of every page.", view: "/", group: "Whole site", parts: [{ title: "Menu", keys: ["items"] }, { title: "Footer", keys: ["footerHeading", "centreLinks", "involvedLinks"] }] },
  people: { title: "People", about: "Names, roles and portraits on About us and Mosque.", view: "/about-us", group: "Whole site" },
};

export const postPath = (p: Post) => p.link || `/media/${p.slug}`;

/** Every address on the site, with its name. */
export function sitePages(c: Content): { path: string; title: string }[] {
  const own = (Object.keys(sectionInfo) as SectionKey[])
    .filter((k) => sectionInfo[k].group === "Pages" && k !== "pages")
    .map((k) => ({ path: sectionInfo[k].view, title: sectionInfo[k].title }));
  return [
    ...own,
    { path: "/donate", title: "Donate" },
    ...c.pages.items.map((p) => ({ path: `/${p.slug}`, title: p.title })),
    ...c.news.items.filter((p) => !p.link).map((p) => ({ path: `/media/${p.slug}`, title: p.title })),
  ];
}

/** Links to pages that do not exist, and the section each one is in. */
export function brokenLinks(c: Content) {
  const known = new Set(sitePages(c).map((p) => p.path));
  const broken: { path: string; section: SectionKey }[] = [];
  const check = (href: string, section: SectionKey) => {
    const path = href.split(/[?#]/)[0]!;
    if (href.startsWith("/") && !known.has(path) && !/^\/(files|uploads|media)\/.+\.[a-z0-9]+$/.test(path)) broken.push({ path, section });
  };
  const walk = (value: unknown, section: SectionKey, key = "") => {
    if (typeof value === "string") {
      if (/link$/i.test(key) && value) check(value, section);
      else for (const m of value.matchAll(/\]\((\/[^)\s]*)\)/g)) check(m[1]!, section);
    } else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, section, k);
  };
  for (const key of Object.keys(sections) as SectionKey[]) walk(c[key], key);
  return broken;
}
