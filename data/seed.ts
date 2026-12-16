import { pages, programmes, slides } from "./content.ts";
export const labels = {
  home: ["Home", "الرئيسية"],
  about: pages.about.title,
  team: ["Our team", "فريقنا"],
  programmes: pages.programmes.title,
  projects: pages.projects.title,
  impact: pages.impact.title,
  news: ["News", "الأخبار"],
  reports: pages.reports.title,
  gallery: ["Gallery", "المعرض"],
  partners: pages.partners.title,
  careers: pages.careers.title,
  safeguarding: pages.safeguarding.title,
  contact: pages.contact.title,
  donate: ["Donate", "تبرع"],
  search: ["Search", "البحث"],
  settings: ["Contact channels", "قنوات التواصل"],
};
export type Section = keyof typeof labels;
export type Lang = "en" | "ar";
const tr = ([en, ar]: string[]) => ({ _type: "localized", en, ar });
const base = (
  type: string,
  slug: string,
  title: string[],
  summary: string[],
  category: string,
  order: number,
) => ({
  _type: type,
  _id: "cahd-" + type + "-" + slug,
  title: tr(title),
  slug: { _type: "slug", current: slug },
  summary: tr(summary),
  category,
  approved: true,
  order,
  date: "2026-12-13",
});
const headings: Record<
  string,
  {
    title: string[];
    summary: string[];
    sections: { title: string[]; body: string[] }[];
  }
> = {
  ...pages,
  home: { title: slides[0].title, summary: slides[0].sub, sections: [] },
  team: {
    title: labels.team,
    summary: [
      "Meet the people behind our work in South Sudan.",
      "تعرّف على الأشخاص الذين يقفون خلف عملنا في جنوب السودان.",
    ],
    sections: [],
  },
  gallery: {
    title: labels.gallery,
    summary: ["Photographs and films from our work.", "صور وأفلام من عملنا."],
    sections: [],
  },
};
const images: Record<string, string> = {
  about: "p7",
  programmes: "p1",
  projects: "p4",
  impact: "p3",
  news: "p7",
  partners: "p5",
  careers: "p3",
  team: "p7",
};
const feature = (
  key: string,
  style: string,
  title: string[],
  body?: string[],
  localImage?: string,
) => ({
  _type: "panel",
  _key: key,
  style,
  title: tr(title),
  ...(body ? { body: tr(body) } : {}),
  ...(localImage ? { localImage } : {}),
});
function highlights(slug: string) {
  if (slug === "about")
    return [
      ...pages.about.values.map((x) =>
        feature(x.key, "value", x.title, x.body),
      ),
      ...pages.about.objectives.map((v, i) =>
        feature("goal" + i, "objective", v),
      ),
    ];
  if (slug === "home")
    return [
      feature(
        "feature",
        "feature",
        ["Rooted in South Sudan.", "جذورنا في جنوب السودان."],
        [
          "Our vision is healthy, resilient and self-reliant communities.",
          "رؤيتنا مجتمعات صحية وقدرة على الصمود والاعتماد على الذات.",
        ],
        "/images/p7.webp",
      ),
    ];
  if (slug !== "partners" && slug !== "careers") return [];
  const ar = [
    "وكالات الأمم المتحدة",
    "حكومة جنوب السودان",
    "المنظمات الدولية",
    "المنظمات الوطنية",
    "المؤسسات الأكاديمية",
    "منظمات المجتمع المحلي",
  ];
  return [
    ...(slug === "partners"
      ? pages.partners.partners.map((x, i) =>
          feature("logo" + i, "partner", [x.name, ar[i]], undefined, x.logo),
        )
      : []),
    ...pages[slug].opportunities.map((x) =>
      feature(x.key, "opportunity", x.title, x.body, x.image),
    ),
  ];
}
export const seed = [
  ...slides
    .slice(1)
    .map((x, i) => ({
      ...base(
        "slide",
        i ? "livelihoods" : "water",
        x.title,
        x.sub,
        "Feature",
        i,
      ),
      localImage: "/images/" + x.image + ".webp",
      eyebrow: tr(x.tag),
      emphasis: tr(x.em),
      target: i ? "livelihoods-and-resilience" : "water-sanitation-and-hygiene",
    })),

  ...Object.entries(headings).map(([slug, p], i) => ({
    ...base("landing", slug, p.title, p.summary, "Page", i),
    localImage: "/images/" + (images[slug] || "hero") + ".webp",
    ...(slug === "home"
      ? { eyebrow: tr(slides[0].tag), emphasis: tr(slides[0].em) }
      : {}),
    panels: [
      ...p.sections.map((s, n) =>
        feature("section" + n, "text", s.title, s.body),
      ),
      ...highlights(slug),
    ],
  })),
  ...programmes.map((p, i) => ({
    ...base(
      "programmes",
      p.slug,
      p.title,
      p.summary,
      [
        "Health and nutrition",
        "WASH",
        "Education",
        "Livelihoods",
        "Gender and inclusion",
        "Child protection",
        "Peacebuilding",
      ][i],
      i,
    ),
    body: tr(p.body),
    localImage: p.image,
  })),
  {
    ...base(
      "settings",
      "office",
      ["Juba office", "مكتب جوبا"],
      ["Juba, South Sudan", "جوبا، جنوب السودان"],
      "Office",
      0,
    ),
    email: "info@infocahd.org",
    phone: "+211914513900",
    phoneAlt: "+211911858609",
    latitude: 4.843864,
    longitude: 31.574426,
  },
  {
    ...base(
      "reports",
      "profile",
      ["Organizational profile", "الملف التعريفي"],
      ["Read about CAHD and our mission.", "اقرأ عن المنظمة ورسالتنا."],
      "Organizational profile",
      0,
    ),
    localPdf: true,
  },
];
const roles = [
  ["Executive Director", "المدير التنفيذي"],
  ["Health Coordinator", "منسق الصحة"],
  ["Programme Manager", "مدير البرامج"],
  ["Education Lead", "مسؤول التعليم"],
  ["Community Officer", "مسؤول المجتمع"],
];
export const demo = [
  ...seed,
  ...roles.map((position, i) => ({
    ...base(
      "team",
      "demo-" + (i + 1),
      ["Sample profile " + (i + 1), "ملف تجريبي " + (i + 1)],
      [
        "Illustrative profile for layout review. This is not a CAHD employee.",
        "نموذج توضيحي للتصميم ولا يمثل موظفاً حقيقياً.",
      ],
      "Staff",
      i,
    ),
    position: tr(position),
    honorific: tr(["Mx", "السيد/ة"]),
    localImage: "/images/team/team-placeholder-0" + (i + 1) + ".webp",
    education: [
      {
        qualification: tr(["Sample degree", "مؤهل تجريبي"]),
        institution: tr(["Example University", "جامعة تجريبية"]),
        year: 2021,
      },
    ],
    body: tr([
      "This space tells the story of a team member’s work and experience.",
      "مساحة لعرض الخبرة المهنية وعمل عضو الفريق.",
    ]),
  })),
  ...programmes.slice(0, 3).map((p, i) => ({
    ...base(
      "news",
      p.slug,
      ["Sample · " + p.title[0], "نموذج · " + p.title[1]],
      p.summary,
      "News",
      i,
    ),
    localImage: p.image,
    body: tr(p.body),
    byline: "CAHD · Demo",
    tags: ["Community"],
  })),
];
