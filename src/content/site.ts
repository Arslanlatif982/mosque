import media from "./media.json";

/**
 * Everything the centre may want to change lives in src/content.
 * An admin panel can later replace these files without touching the page designs.
 */
export type Photo = { src: string; width: number; height: number; alt: string };

const labels: Record<string, string> = {
  "about-us": "Inverclyde Muslim Centre and its community",
  services: "Services at Inverclyde Muslim Centre",
  "sport-activities": "The IMC Youth Club playroom",
  media: "Community life at Inverclyde Muslim Centre",
  "children-classes": "Children’s classes at Inverclyde Muslim Centre",
  "old-building": "The old building",
  "food-programmes": "Food programmes at Inverclyde Muslim Centre",
  "current-mosque": "Inside the current mosque",
  "local-authorities": "Working with local authorities",
  "future-mosque": "3D design concept for the new building",
  "islamic-festival": "Islamic festival at the centre",
  "community-program": "Community programme at the centre",
  "muslim-burial-area": "Work under way to prepare the Muslim burial area, with a long trench dug across the grass",
  mosque: "Inverclyde Muslim Centre",
  };

const newBuilding = [
  "mihrab with patterned tile columns",
  "prayer hall windows and carpet",
  "prayer hall looking towards the mihrab",
  "prayer hall with a tall window",
  "entrance wall with an archway picture and shelves",
  "shelves and an archway picture",
  "mihrab seen from the side",
  "prayer hall ceiling and windows",
  "panelled wall and patterned carpet",
  "white wall panelling",
  "marble column and hanging lights",
  "marble column in the prayer hall",
  "wall with hanging lights",
  "prayer hall seen past a marble column",
  "ceiling with inset lighting",
];

export function photos(page: string): Photo[] {
  const list = (media as Record<string, { src: string; width: number; height: number }[]>)[page] ?? [];
  const label = labels[page] ?? "Inverclyde Muslim Centre";
  return list.map((p, i) => ({
    ...p,
    alt:
      page === "new-building" && newBuilding[i]
        ? `3D design for the new building: ${newBuilding[i]}`
        : list.length > 1
          ? `${label}, photo ${i + 1} of ${list.length}`
          : label,
  }));
}

const peopleOrder = ["Mohammed Akhtar", "Hamid Akhtar", "Abdul Wajid", "Rana Saleem", "Abdul Wahid", "Imam Bilal"];
export const roles: Record<string, string> = { "Mohammed Akhtar": "Chairman" };
export const portrait = (name: string) => photos("people")[peopleOrder.indexOf(name)];

export type Cause = {
  id: "future" | "general";
  title: string;
  description: string;
  /** Pounds. Leave as null until the centre has confirmed the figure. */
  raised: number | null;
  target: number | null;
};

export type PrayerDay = {
  /** YYYY-MM-DD */
  date: string;
  hijri: string;
  midnight: string;
  /** 24-hour HH:MM. Sunrise has no iqamah. */
  times: { name: string; begins: string; iqamah?: string }[];
};

export const site = {
  name: "Inverclyde Muslim Centre",
  description:
    "A welcoming mosque and community hub in Greenock, Scotland. A place for prayer, Islamic learning, and community unity.",
  address: "9 Laird Street, Greenock, PA15 1LB",
  email: "info@imcgreenock.com",
  phone: "01475 725744",
  phoneHref: "tel:+441475725744",
  map: "https://maps.app.goo.gl/XofDFCRVXsSipBxS8?g_st=iw",
  whatsapp: "https://chat.whatsapp.com/CeuTcJRz2DQ2LY5DWlGWYD",
  /** Add the centre's Facebook page address to show it in the footer. */
  facebook: null as string | null,
  volunteerPolicy: "/files/volunteer-policy.pdf",
  imamVideo: "/files/imam-bilal.mp4",
  ramadanVideo: "/files/ramadan-2026.mp4",
  footer: "Where Muslims find faith, community, and belonging",
  prayers: ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"],
  /** The centre's own Masjidbox page. Shown on the prayer times page, and updated there by the centre. */
  prayerBoard: "https://masjidbox.com/prayer-times/inverclyde-muslim-centre",
  /** Optional monthly timetable. When filled in, it is shown instead of the Masjidbox page.
      Do not copy the one on the old website: its times are for London, not Greenock. */
  timetable: [] as PrayerDay[],
  volunteerAreas: [
    "Housekeeping",
    "Groundskeeping",
    "Events",
    "Media & Technology",
    "Accounting & Bookkeeping (Xero)",
    "Boys Youth Club",
    "Girls Youth Club",
    "Poverty Relief",
    "Ramadhan",
    "Education",
    "Funerals (Male)",
    "Funerals (Female)",
    "New to Islam (Male)",
    "New to Islam (Female)",
    "Elderly Care",
    "Other",
  ],
  consents: [
    "I confirm that I will follow instructions from the IMC Volunteer Leads",
    "I have read the IMC Volunteer Policy",
    "I agree to IMC contacting me regarding this volunteering opportunity via WhatsApp",
  ],
  team: ["Mohammed Akhtar", "Hamid Akhtar", "Abdul Wajid", "Rana Saleem", "Abdul Wahid"],
  collaborators: ["Mohammed Akhtar", "Imam Bilal", "Hamid Akhtar", "Abdul Wajid", "Rana Saleem", "Abdul Wahid"],
};

export const appeal = {
  heading: "Help build our new mosque",
  intro:
    "Inverclyde Muslim Centre is raising funds for a new building. Your gift supports the next chapter of our community.",
  designs: "These 3D images show the design concepts for the new building.",
  amounts: [10, 25, 50, 100],
  defaultAmount: 50,
  /** Path or address of the appeal video. The video section appears once this is set. */
  video: null as string | null,
  videoPoster: null as string | null,
  /** Verified bank details. The bank transfer section shows them once this is set. */
  bank: null as { bank: string; accountName: string; accountNumber: string; sortCode: string } | null,
  causes: [
    {
      id: "future",
      title: "New Building Appeal",
      description: "Support Inverclyde Muslim Centre’s new building project.",
      raised: null,
      target: null,
    },
    {
      id: "general",
      title: "General Mosque Fund",
      description: "Support the mosque and the community it serves.",
      raised: null,
      target: null,
    },
  ] as Cause[],
};

export const services = [
  {
    title: "Daily Prayers",
    path: "/prayer-times",
    description:
      "The five daily prayers in congregation, Friday Jumu’ah, and Eid prayers, in a peaceful place for worship and reflection.",
    photo: photos("services")[0],
  },
  {
    title: "Children’s Classes",
    path: "/children-classes",
    description: "Islamic education, character building and a love for learning, Monday to Friday.",
    photo: photos("services")[1],
  },
  {
    title: "Sport Activities",
    path: "/sport-activities",
    description: "A safe, fun and engaging youth club for young people, every Wednesday.",
    photo: photos("services")[2],
  },
  {
    title: "Food Programmes",
    path: "/food-programmes",
    description: "Daily iftar in Ramadan, and cooked meals for refugees and people in need.",
    photo: photos("services")[3],
  },
  {
    title: "Community Program",
    path: "/community-program",
    description: "Activities that encourage dialogue, mutual respect and cooperation.",
    photo: photos("services")[4],
  },
  {
    title: "Islamic Festivals",
    path: "/islamic-festival",
    description: "Eid ul Fitr and Eid ul Adha celebrations that welcome the whole community.",
    photo: photos("services")[5],
  },
];

export const nav = [
  { title: "Mosque", path: "/mosque" },
  {
    title: "Services",
    path: "/services",
    children: [
      { title: "All services", path: "/services" },
      { title: "IMC Volunteering", path: "/official-imc-volunteering" },
      { title: "Children’s Classes", path: "/children-classes" },
      { title: "Sport Activities", path: "/sport-activities" },
    ],
  },
  { title: "Prayer Times", path: "/prayer-times" },
  { title: "Burial Area", path: "/muslim-burial-area" },
  { title: "Media", path: "/media" },
  { title: "About Us", path: "/about-us" },
  { title: "Contact", path: "/contact" },
];
