"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe2,
  Heart,
  HeartPulse,
  Droplets,
  GraduationCap,
  Sprout,
  Users,
  ShieldCheck,
  HandHeart,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  MapPin,
  Compass,
  Download,
  Mail,
  Phone,
  Layers,
  FileText,
  Play,
} from "lucide-react";
import { pages, programmes } from "../data/content";
import ActionForm from "./ActionForm";
import Analytics from "./Analytics";
import ContactLayout from "./ContactLayout";
import ValuesGrid from "./ValuesGrid";

type Item = {
  id: string;
  section: string;
  title: string;
  summary?: string;
  body?: string;
  image?: string;
  imageAlt?: string;
  pdf?: string;
  url?: string;
  category?: string;
  date?: string;
  location?: string;
  beneficiaries?: string;
  objectives?: string;
  activities?: string;
  results?: string;
  value?: string;
  unit?: string;
  phone?: string;
  email?: string;
  slug?: string;
  videoUrl?: string;
  mapUrl?: string;
  whatsapp?: string;
  socialLinks?: { url: string; label: string }[];
};

type PageExtras = {
  values?: { key: string; title: [string, string]; body: [string, string] }[];
  objectives?: [string, string][];
  partners?: { name: string; logo: string; url?: string }[];
  opportunities?: {
    key: string;
    title: [string, string];
    body: [string, string];
    image: string;
  }[];
};

const icons = [
  HeartPulse,
  Droplets,
  GraduationCap,
  Sprout,
  Users,
  ShieldCheck,
  HandHeart,
];

const slides = [
  {
    image: "hero",
    tag: ["Community-led development", "تنمية بقيادة المجتمع"],
    title: ["Together for", "معاً من أجل"],
    em: ["lasting change.", "تغيير مستدام."],
    sub: [
      "Supporting health, dignity and opportunity alongside communities across South Sudan.",
      "نعمل مع مجتمعات جنوب السودان لدعم الصحة والكرامة وإتاحة الفرص.",
    ],
    link: "programmes",
  },
  {
    image: "p2",
    tag: ["Water, sanitation & hygiene", "المياه والصرف الصحي والنظافة"],
    title: ["Clean water.", "مياه نظيفة."],
    em: ["Healthier lives.", "حياة أكثر صحة."],
    sub: [
      "Explore how safe water and practical hygiene education support community health.",
      "اكتشف كيف تدعم المياه الآمنة والتوعية بالنظافة صحة المجتمع.",
    ],
    link: "programmes",
  },
  {
    image: "p4",
    tag: ["Livelihoods & resilience", "سبل العيش والقدرة على الصمود"],
    title: ["Local skills.", "مهارات محلية."],
    em: ["Lasting resilience.", "قدرة مستدامة."],
    sub: [
      "Discover CAHD’s approach to sustainable livelihoods and community-led development.",
      "تعرف على نهج المنظمة في دعم سبل العيش المستدامة والتنمية المجتمعية.",
    ],
    link: "programmes",
  },
];

const groups = [
  { en: "Our work", ar: "عملنا", keys: ["programmes", "projects", "impact"] },
  { en: "Resources", ar: "الموارد", keys: ["reports", "news", "safeguarding"] },
  {
    en: "Get involved",
    ar: "شارك معنا",
    keys: ["partners", "careers", "contact"],
  },
];

/** Allow internal paths, mailto, tel, and https — not just https */
function safeLink(url?: string) {
  if (!url) return undefined;
  if (/^(https:\/\/|mailto:|tel:|\/)/.test(url)) return url;
  return undefined;
}

/** useContent — async IIFE + rejection sink + throwing-safe cleanup */
function useContent(section: string, lang: string) {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    const abort = new AbortController();
    setItems([]);

    const request = fetch(
      "/api/content?lang=" + lang + (section ? "&section=" + section : ""),
      { signal: abort.signal },
    );
    request.catch(() => {});

    (async () => {
      try {
        const res = await request;
        if (!res.ok) return;
        const data = await res.json();
        if (abort.signal.aborted) return;
        if (Array.isArray(data.items)) setItems(data.items);
      } catch (err) {
        if (abort.signal.aborted) return;
        if (err instanceof Error && err.name === "AbortError") return;
      }
    })();

    return () => {
      try {
        abort.abort();
      } catch {
        /* swallow on teardown */
      }
    };
  }, [section, lang]);
  return items;
}

export default function Website({ path }: { path: string[] }) {
  const key = path[0] || "home";
  const [ar, setAr] = useState(false);
  const [dark, setDark] = useState(false);
  const [slide, setSlide] = useState(0);
  const [query, setQuery] = useState("");
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<Item | null>(null);
  const rail = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  const reducedMotion = useRef(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const i = ar ? 1 : 0,
    lang = ar ? "ar" : "en";
  const t = (en: string, arabic: string) => (ar ? arabic : en);

  const content = useContent("", lang);
  const entries = content.filter(
    (x) => x.section === (key === "home" ? "news" : key),
  );
  const settings = content.filter((x) => x.section === "settings");
  const gallery = content.filter((x) => x.section === "gallery");

  // Persist language/theme/query on mount
  useEffect(() => {
    setAr(localStorage.getItem("cahd-lang") === "ar");
    setDark(localStorage.getItem("cahd-theme") === "dark");
    setQuery(new URLSearchParams(location.search).get("q") || "");
    reducedMotion.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
  }, []);

  // Apply lang/dir/theme to <html>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = ar ? "rtl" : "ltr";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [lang, ar, dark]);

  // Slider auto-advance — pause on hover, respect reduced-motion
  useEffect(() => {
    if (key !== "home" || paused || reducedMotion.current) return;
    const id = setInterval(
      () => setSlide((s) => (s + 1) % slides.length),
      7000,
    );
    return () => clearInterval(id);
  }, [key, paused, slide]);

  // Global escape + click-outside for nav menus and dialog
  useEffect(() => {
    function closeMenus() {
      nav.current
        ?.querySelectorAll<HTMLDetailsElement>("details[open]")
        .forEach((detail) => (detail.open = false));
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenus();
        setSelected(null);
      }
    }
    function onPointer(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) closeMenus();
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  // Dialog focus management — trap focus, restore on close
  useEffect(() => {
    if (!selected) return;
    returnFocusRef.current = document.activeElement as HTMLElement;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const closeBtn = dialog.querySelector<HTMLButtonElement>(".close");
    closeBtn?.focus();

    function trapFocus(e: KeyboardEvent) {
      if (e.key !== "Tab") return;
      const focusable = dialog!.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", trapFocus);
    return () => {
      document.removeEventListener("keydown", trapFocus);
      returnFocusRef.current?.focus?.();
    };
  }, [selected]);

  // Search
  const pageMatches = [
    ...Object.entries(pages).map(([k, p]) => ({
      href: "/" + k + "/",
      title: p.title,
      summary: p.summary,
    })),
    ...programmes.map((p) => ({
      href: "/programmes/" + p.slug + "/",
      title: p.title,
      summary: p.summary,
    })),
  ].filter((x) =>
    [...x.title, ...x.summary]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  const matchingContent = content.filter(
    (x) =>
      x.section !== "settings" &&
      [x.title, x.summary, x.body]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );

  const hasQuery = query.trim().length > 0;
  const hasResults = pageMatches.length > 0 || matchingContent.length > 0;

  const story = slides[slide];
  const page = pages[key] as (typeof pages)[string] & PageExtras;
  const program =
    key === "programmes" ? programmes.find((p) => p.slug === path[1]) : null;

  const scrollRail = useCallback(
    (dir: 1 | -1) => {
      if (!rail.current) return;
      const amount = (ar ? -1 : 1) * dir * (rail.current.clientWidth * 0.64);
      rail.current.scrollBy({
        left: amount,
        behavior: reducedMotion.current ? "auto" : "smooth",
      });
    },
    [ar],
  );

  const cards = (all: boolean) => (
    <div className={all ? "cards card-grid" : "cards rail"} ref={rail}>
      {programmes.map((p, n) => {
        const Icon = icons[n] || HeartPulse;
        return (
          <a
            className="program-card"
            key={p.slug}
            href={"/programmes/" + p.slug + "/"}
          >
            <img loading="lazy" src={"/images/p" + (n + 1) + ".webp"} alt="" />
            <div className="cardshade" />
            <span className="card-icon">
              <Icon size={21} />
            </span>
            <div className="card-caption">
              <h3>{p.title[i]}</h3>
              <span>
                {t("Explore programme", "استكشف البرنامج")}{" "}
                <ArrowUpRight size={15} />
              </span>
            </div>
          </a>
        );
      })}
    </div>
  );

  const records = (list: Item[]) => (
    <div className="records">
      {list.map((item) => (
        <button
          className="record"
          key={item.id}
          onClick={() => setSelected(item)}
        >
          {item.image && (
            <img src={item.image} alt={item.imageAlt || ""} loading="lazy" />
          )}
          <small>{item.category || item.date}</small>
          <h3>{item.title}</h3>
          <p>{item.summary}</p>
          <span>
            {t("Read more", "اقرأ المزيد")} <ArrowUpRight size={15} />
          </span>
        </button>
      ))}
    </div>
  );

  const documentCard = (
    <a className="doc-card" href="/files/profile.pdf" download>
      <span className="doc-icon">
        <FileText />
      </span>
      <div>
        <small>PDF · English</small>
        <h3>{t("Organizational Profile", "الملف التعريفي للمنظمة")}</h3>
      </div>
      <Download size={21} />
    </a>
  );

  return (
    <>
      {!["safeguarding", "donate", "contact"].includes(key) && (
        <Analytics id={process.env.NEXT_PUBLIC_GA_ID} ar={ar} />
      )}
      <a className="skip" href="#main">
        {t("Skip to content", "انتقل إلى المحتوى")}
      </a>

      <header className="site-header" ref={nav}>
        <div className="header-in">
          <a href="/" className="brand" aria-label="CAHD home">
            <img src="/images/logo.webp" alt="CAHD" />
          </a>
          <nav
            id="main-navigation"
            className="navigation"
            aria-label={t("Main navigation", "التنقل الرئيسي")}
          >
            <a
              href="/"
              className={key === "home" ? "active" : ""}
              aria-current={key === "home" ? "page" : undefined}
            >
              {t("Home", "الرئيسية")}
            </a>
            <a
              className={key === "about" ? "active" : ""}
              href="/about/"
              aria-current={key === "about" ? "page" : undefined}
            >
              {t("About us", "من نحن")}
            </a>
            {groups.map((g) => (
              <details className="group" name="navigation-sections" key={g.en}>
                <summary>
                  {t(g.en, g.ar)}
                  <ChevronDown size={13} />
                </summary>
                <div className="dropdown">
                  {g.keys.map((k) => (
                    <a href={"/" + k + "/"} key={k}>
                      {pages[k]?.title[i]}
                    </a>
                  ))}
                </div>
              </details>
            ))}
          </nav>
          <div className="tools">
            <a
              className="tool-icon search-icon"
              aria-label={t("Search website", "ابحث في الموقع")}
              href="/search/"
            >
              <Search size={19} />
            </a>
            <button
              className="locale"
              aria-label={t("Switch to Arabic", "Switch to English")}
              onClick={() => {
                localStorage.setItem("cahd-lang", ar ? "en" : "ar");
                setAr(!ar);
              }}
            >
              <Globe2 size={16} />
              {ar ? "EN" : "AR"}
            </button>
            <button
              className="tool-icon theme"
              aria-label={t("Toggle color theme", "تغيير المظهر")}
              onClick={() => {
                localStorage.setItem("cahd-theme", dark ? "light" : "dark");
                setDark(!dark);
              }}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <a className="donate" href="/donate/">
              <Heart size={16} />
              {t("Donate", "تبرع")}
            </a>
            <details className="mobile-switch">
              <summary
                className="hamb"
                aria-label={t("Toggle navigation", "التنقل")}
                aria-controls="main-navigation"
              >
                <Menu />
              </summary>
            </details>
          </div>
        </div>
      </header>

      <main id="main">
        {key === "home" ? (
          <>
            <section
              className="hero"
              aria-roledescription="carousel"
              aria-label={t("Featured stories", "قصص مميزة")}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
            >
              <img
                className="hero-photo"
                key={story.image}
                src={"/images/" + story.image + ".webp"}
                fetchPriority="high"
                alt=""
              />
              <div className="hero-shade" />
              <div className="hero-inner">
                <div className="kicker hero-label">
                  <span className="rule" />
                  {story.tag[i]}
                </div>
                <h1>
                  {story.title[i]}
                  <br />
                  <em>{story.em[i]}</em>
                </h1>
                <p>{story.sub[i]}</p>
                <div className="hero-actions">
                  <a
                    className="primary"
                    href={
                      slide
                        ? "/programmes/" +
                          programmes[slide === 1 ? 1 : 3].slug +
                          "/"
                        : "/programmes/"
                    }
                  >
                    <Compass size={17} />
                    {t("Explore our work", "استكشف عملنا")}
                  </a>
                  <a className="outline" href="/about/">
                    {t("About CAHD", "عن المنظمة")}
                  </a>
                </div>
              </div>
              <div className="hero-bottom">
                <span className="location">
                  <MapPin size={15} />
                  {t("Republic of South Sudan", "جمهورية جنوب السودان")}
                </span>
                <div
                  className="pager"
                  role="tablist"
                  aria-label={t("Slides", "الشرائح")}
                >
                  <span className="slide-num">
                    0{slide + 1} <b>/ 03</b>
                  </span>
                  {slides.map((_, n) => (
                    <button
                      key={n}
                      role="tab"
                      aria-selected={n === slide}
                      aria-label={t("Show slide ", "عرض الشريحة ") + (n + 1)}
                      onClick={() => setSlide(n)}
                    >
                      <span />
                    </button>
                  ))}
                  <button
                    className="cycle"
                    aria-label={t("Next slide", "الشريحة التالية")}
                    onClick={() => setSlide((slide + 1) % 3)}
                  >
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </section>

            <section className="section program-section">
              <div className="heading-row">
                <div>
                  <div className="kicker">
                    <span className="rule" />
                    {t("Our focus areas", "مجالات تركيزنا")}
                  </div>
                  <h2>{t("Our programmes", "برامجنا")}</h2>
                </div>
                <div className="rail-actions">
                  <a className="text-link" href="/programmes/">
                    {t("View all programmes", "عرض كل البرامج")}{" "}
                    <ArrowUpRight size={16} />
                  </a>
                  <button
                    aria-label={t("Previous programmes", "البرامج السابقة")}
                    onClick={() => scrollRail(-1)}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    aria-label={t("Next programmes", "البرامج التالية")}
                    onClick={() => scrollRail(1)}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
              {cards(false)}
            </section>

            <section className="feature section">
              <img loading="lazy" src="/images/p7.webp" alt="" />
              <div>
                <div className="kicker">
                  <span className="rule" />
                  {t("Who we are", "من نحن")}
                </div>
                <h2>
                  {t("Rooted in South Sudan.", "جذورنا في جنوب السودان.")}
                </h2>
                <p>{pages.about.summary[i]}</p>
                <p>
                  {t(
                    "Our vision is healthy, resilient and self-reliant communities.",
                    "رؤيتنا مجتمعات صحية وقدرة على الصمود والاعتماد على الذات.",
                  )}
                </p>
                <a className="text-link" href="/about/">
                  {t("Meet CAHD", "تعرف على المنظمة")}{" "}
                  <ArrowUpRight size={16} />
                </a>
              </div>
            </section>

            {(["projects", "impact"] as const).map((section) => {
              const featured = content
                .filter((item) => item.section === section)
                .slice(0, 3);
              return (
                featured.length > 0 && (
                  <section className="section resources" key={section}>
                    <h2>{pages[section].title[i]}</h2>
                    {records(featured)}
                  </section>
                )
              );
            })}

            <section className="section resources">
              <div className="kicker">
                <span className="rule" />
                {t("Explore CAHD", "اكتشف المنظمة")}
              </div>
              <h2>{t("From the organization", "من المنظمة")}</h2>
              {entries.length > 0 && records(entries.slice(0, 3))}
              <div className="resource-grid">
                {documentCard}
                {(["projects", "impact", "news", "partners"] as const).map(
                  (s, n) => (
                    <a className="doc-card" href={"/" + s + "/"} key={s}>
                      <span className="doc-icon">
                        {n % 2 ? <HandHeart /> : <Layers />}
                      </span>
                      <h3>{pages[s].title[i]}</h3>
                      <ArrowUpRight size={18} />
                    </a>
                  ),
                )}
              </div>
            </section>
          </>
        ) : key === "search" ? (
          <section className="section interior">
            <div className="kicker">
              <Search size={15} /> CAHD
            </div>
            <h1>{t("Search the website", "ابحث في الموقع")}</h1>
            <input
              className="search-field"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                "Search programmes, reports and pages…",
                "ابحث عن البرامج والتقارير والصفحات…",
              )}
              aria-label={t("Search", "بحث")}
            />
            <div className="results" aria-live="polite">
              {pageMatches.map((x) => (
                <a key={x.href} href={x.href}>
                  <h3>{x.title[i]}</h3>
                  <p>{x.summary[i]}</p>
                </a>
              ))}
            </div>
            {matchingContent.length > 0 && records(matchingContent)}
            {hasQuery && !hasResults && (
              <p className="no-results">
                {t("No matching pages.", "لا توجد صفحات مطابقة.")}
              </p>
            )}
          </section>
        ) : (
          page && (
            <>
              <section className="inside-hero">
                <img
                  src={
                    program
                      ? "/images/p" +
                        (programmes.indexOf(program) + 1) +
                        ".webp"
                      : "/images/" +
                        ({
                          about: "p7",
                          projects: "p4",
                          impact: "p3",
                          news: "p7",
                          partners: "p5",
                          careers: "p3",
                          programmes: "p1",
                        }[key] || "hero") +
                        ".webp"
                  }
                  alt=""
                />
                <div className="hero-shade" />
                <div className="section">
                  <a className="crumb" href="/">
                    {t("Home", "الرئيسية")}
                  </a>{" "}
                  <span> / </span>{" "}
                  {program ? (
                    <a href="/programmes/">{page.title[i]}</a>
                  ) : (
                    "CAHD"
                  )}
                  <h1>{(program || page).title[i]}</h1>
                  <p>{(program || page).summary[i]}</p>
                </div>
              </section>

              <section className="section interior">
                {program ? (
                  /* ---------- Programme detail ---------- */
                  <div className="reading">
                    <div className="kicker">
                      <span className="rule" />
                      {t("Programme overview", "نظرة عامة على البرنامج")}
                    </div>
                    <p>
                      {entries.find((item) => item.slug === program.slug)
                        ?.body || program.body[i]}
                    </p>
                    <a className="primary" href="/contact/">
                      {t("Contact our team", "تواصل مع فريقنا")}
                    </a>
                  </div>
                ) : key === "contact" ? (
                  /* ---------- Contact page: ONE form + ONE map ---------- */
                  <>
                    <div className="contact-links">
                      <a href="mailto:info@infocahd.org">
                        <Mail /> info@infocahd.org
                      </a>
                      <a href="tel:+211914513900">
                        <Phone /> +211 914 513 900
                      </a>
                      <a href="tel:+211911858609">
                        <Phone /> +211 911 858 609
                      </a>
                    </div>

                    <ContactLayout
                      lang={lang}
                      left={<ActionForm kind="contact" lang={lang} />}
                    />

                    {settings.length > 0 && (
                      <div className="contact-links">
                        {settings.map((item) =>
                          safeLink(item.url) ? (
                            <a
                              className="text-link"
                              key={item.id}
                              href={item.url}
                            >
                              {item.title}
                              <ArrowUpRight size={16} />
                            </a>
                          ) : null,
                        )}
                      </div>
                    )}

                    {records(entries)}

                    {page.sections.length > 0 && (
                      <div className="page-sections">
                        {page.sections
                          .filter(
                            (s) =>
                              !entries.length ||
                              !/(no |not yet|awaiting)/i.test(s.body[0]),
                          )
                          .map((s, n) => (
                            <article key={n}>
                              <h2>{s.title[i]}</h2>
                              <p>{s.body[i]}</p>
                            </article>
                          ))}
                      </div>
                    )}
                  </>
                ) : (
                  /* ---------- Every other page ---------- */
                  <>
                    {key === "programmes" && cards(true)}
                    {key === "reports" && documentCard}

                    {records(entries)}
                    {key === "news" && records(gallery)}

                    {/* Page body sections */}
                    {page.sections.length > 0 && (
                      <div className="page-sections">
                        {page.sections
                          .filter(
                            (s) =>
                              !entries.length ||
                              !/(no |not yet|awaiting)/i.test(s.body[0]),
                          )
                          .map((s, n) => (
                            <article key={n}>
                              <h2>{s.title[i]}</h2>
                              <p>{s.body[i]}</p>
                            </article>
                          ))}
                      </div>
                    )}

                    {/* ===== Core Values (about page) — full width ===== */}
                    {page.values && page.values.length > 0 && (
                      <section className="values-section">
                        <div className="values-inner">
                          <h2 className="section-title">
                            {t("Our core values", "قيمنا الأساسية")}
                          </h2>
                          <ValuesGrid values={page.values} lang={lang} />
                        </div>
                      </section>
                    )}

                    {/* ===== Strategic Objectives (about page) — full width glassy cards ===== */}
                    {page.objectives && page.objectives.length > 0 && (
                      <section className="objectives-section">
                        <div className="objectives-inner">
                          <h2 className="section-title">
                            {t(
                              "Our strategic objectives",
                              "أهدافنا الاستراتيجية",
                            )}
                          </h2>
                          <div className="objectives-grid">
                            {page.objectives.map((o, n) => (
                              <article className="objective-card" key={n}>
                                <span
                                  className="objective-num"
                                  aria-hidden="true"
                                >
                                  {String(n + 1).padStart(2, "0")}
                                </span>
                                <p className="objective-text">{o[i]}</p>
                              </article>
                            ))}
                          </div>
                        </div>
                      </section>
                    )}

                  
                    {/* ===== Development partners (partners page) ===== */}
                    {page.partners && page.partners.length > 0 && (
                      <section className="page-sections">
                        <article>
                          <h2>
                            {t(
                              "Our development partners",
                              "شركاؤنا في التنمية",
                            )}
                          </h2>
                          <div className="partners-row">
                            {page.partners.map((p) => (
                              <div className="partner-card" key={p.name}>
                                <img src={p.logo} alt={p.name} loading="lazy" />
                              </div>
                            ))}
                          </div>
                        </article>
                      </section>
                    )}

                    {/* ===== Partnership opportunities (partners page) ===== */}
                    {key === "partners" &&
                      page.opportunities &&
                      page.opportunities.length > 0 && (
                        <section className="page-sections">
                          <article>
                            <h2>
                              {t("Partnership opportunities", "فرص الشراكة")}
                            </h2>
                            <div className="opportunity-grid">
                              {page.opportunities.map((o) => (
                                <div className="opportunity-card" key={o.key}>
                                  <img src={o.image} alt="" loading="lazy" />
                                  <div className="opportunity-card-body">
                                    <h3>{o.title[i]}</h3>
                                    <p>{o.body[i]}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </article>
                        </section>
                      )}

                    {/* ===== Partnership enquiry form (partners page) ===== */}
                    {key === "partners" && (
                      <section className="page-sections">
                        <article>
                          <h2>
                            {t("Partnership enquiry", "استفسار عن الشراكة")}
                          </h2>
                          <p>
                            {t(
                              "Interested in working with CAHD? Share a few details and our partnerships team will get in touch.",
                              "هل أنت مهتم بالعمل مع المنظمة؟ شارك بعض التفاصيل وسيتواصل معك فريق الشراكات.",
                            )}
                          </p>
                          <ActionForm kind="contact" lang={lang} />
                        </article>
                      </section>
                    )}

                    {/* ===== Careers — three opportunity types ===== */}
                    {key === "careers" &&
                      page.opportunities &&
                      page.opportunities.length > 0 && (
                        <section className="page-sections">
                          <article>
                            <h2>
                              {t("Opportunities at CAHD", "الفرص في المنظمة")}
                            </h2>
                            <div className="opportunity-grid">
                              {page.opportunities.map((o) => (
                                <div className="opportunity-card" key={o.key}>
                                  <img src={o.image} alt="" loading="lazy" />
                                  <div className="opportunity-card-body">
                                    <h3>{o.title[i]}</h3>
                                    <p>{o.body[i]}</p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </article>
                        </section>
                      )}

                    {/* Forms for donate & safeguarding only */}
                    {(["donate", "safeguarding"] as string[]).includes(key) && (
                      <ActionForm
                        kind={key === "safeguarding" ? "complaint" : "donate"}
                        lang={lang}
                      />
                    )}
                  </>
                )}
              </section>
            </>
          )
        )}
      </main>

      <footer>
        <div className="footer-main">
          <div>
            <div className="foot-logo">
              CA<span>H</span>D
            </div>
            <p>
              {t(
                "Together for Health, Dignity and Development.",
                "معاً من أجل الصحة والكرامة والتنمية.",
              )}
            </p>
            <a href="mailto:info@infocahd.org">info@infocahd.org</a>
          </div>
          {groups.map((g) => (
            <div className="footer-links" key={g.en}>
              <strong>{t(g.en, g.ar)}</strong>
              {g.keys.map((k) => (
                <a key={k} href={"/" + k + "/"}>
                  {pages[k]?.title[i]}
                </a>
              ))}
            </div>
          ))}
        </div>
        <div className="newsletter">
          <h3>{t("CAHD newsletter", "نشرة المنظمة")}</h3>
          <ActionForm kind="newsletter" lang={lang} />
        </div>
        <div className="foot-end">
          <span>
            © {new Date().getFullYear()} CAHD ·{" "}
            {t("South Sudan", "جنوب السودان")}
          </span>
          <a href="/admin/">{t("Staff sign in", "دخول الموظفين")}</a>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              localStorage.removeItem("analytics-choice");
              window.location.reload();
            }}
          >
            {t("Analytics settings", "إعدادات التحليلات")}
          </button>
        </div>
        <small className="photo-credit">
          {t(
            "Programme photographs are AI-generated illustrations.",
            "صور البرامج توضيحية ومولدة بالذكاء الاصطناعي.",
          )}
        </small>
      </footer>

      {selected && (
        <dialog
          open
          ref={dialogRef}
          className="item-dialog"
          aria-label={selected.title}
          aria-modal="true"
        >
          <button
            className="close"
            aria-label={t("Close", "إغلاق")}
            onClick={() => setSelected(null)}
          >
            <X />
          </button>
          {selected.image && (
            <img src={selected.image} alt={selected.imageAlt || ""} />
          )}
          <h2>{selected.title}</h2>
          {[
            selected.summary,
            selected.body,
            selected.location,
            selected.beneficiaries,
            selected.objectives,
            selected.activities,
            selected.results,
            [selected.value, selected.unit].filter(Boolean).join(" "),
          ]
            .filter(Boolean)
            .map((p, n) => (
              <p key={n}>{p}</p>
            ))}
          {safeLink(selected.pdf) && (
            <a href={selected.pdf}>{t("Download PDF", "تنزيل PDF")}</a>
          )}
          {safeLink(selected.url) && (
            <a href={selected.url}>{t("Visit resource", "فتح المورد")}</a>
          )}
        </dialog>
      )}
    </>
  );
}
