import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/data/seed";
import { type Entry, imagePath, href } from "@/lib/content";
export function Photo({ item, hero = false }: { item: Entry; hero?: boolean }) {
  const src = imagePath(item.photo);
  return src ? (
    <Image
      src={src}
      alt={item.alt || ""}
      fill
      sizes={
        hero
          ? "100vw"
          : "(max-width:700px) 100vw, (max-width:1024px) 50vw, 33vw"
      }
      preload={hero}
    />
  ) : (
    <span className="initial">{item.name.slice(0, 1)}</span>
  );
}
export function Cards({ items, lang }: { items: Entry[]; lang: Lang }) {
  return (
    <div className="grid">
      {items.map((item) => (
        <Link
          key={item.id}
          href={href(lang, item)}
          className={"card " + item.section}
        >
          <div className="pic">
            <Photo item={item} />
            <span className="arrow">
              <ArrowUpRight size={19} />
            </span>
          </div>
          <div className="caption">
            {item.section === "news" && (
              <small>
                {item.date} · {item.category}
              </small>
            )}
            {item.value != null && (
              <strong>
                {item.value.toLocaleString(lang)} {item.unit}
              </strong>
            )}
            <h3>
              {item.prefix} {item.name}
            </h3>
            {item.role && <b>{item.role}</b>}
            <p>{item.intro}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}
import {
  HeartPulse,
  Droplets,
  GraduationCap,
  Sprout,
  Users,
  ShieldCheck,
  HandHeart,
  Heart,
  Scale,
  Eye,
  Handshake,
  Accessibility,
  Award,
  Download,
  FileText,
} from "lucide-react";
import { link } from "@/lib/content";
const icons: Record<string, typeof Heart> = {
  "health-and-nutrition": HeartPulse,
  "water-sanitation-and-hygiene": Droplets,
  "education-and-early-childhood": GraduationCap,
  "livelihoods-and-resilience": Sprout,
  "gender-equality-and-inclusion": Users,
  "child-protection": ShieldCheck,
  "peacebuilding-and-community-development": HandHeart,
  humanity: Heart,
  equity: Scale,
  accountability: ShieldCheck,
  transparency: Eye,
  integrity: Handshake,
  participation: Users,
  inclusion: Accessibility,
  respect: HandHeart,
  sustainability: Sprout,
  professionalism: Award,
};
export function Programmes({
  items,
  lang,
  rail = false,
}: {
  items: Entry[];
  lang: Lang;
  rail?: boolean;
}) {
  return (
    <div
      className={rail ? "cards rail" : "cards card-grid"}
      id={rail ? "programme-rail" : undefined}
    >
      {items.map((x) => {
        const Icon = icons[x.slug] || Heart;
        return (
          <Link href={href(lang, x)} className="program-card" key={x.id}>
            <Photo item={x} />
            <div className="cardshade" />
            <span className="card-icon">
              <Icon size={21} />
            </span>
            <div className="card-caption">
              <h3>{x.name}</h3>
              <span>
                {lang === "ar" ? "استكشف البرنامج" : "Explore programme"}{" "}
                <ArrowUpRight size={15} />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
export function Banner({
  item,
  lang,
  programme = false,
}: {
  item: Entry;
  lang: Lang;
  programme?: boolean;
}) {
  const ar = lang === "ar";
  return (
    <section className="inside-hero">
      <Photo item={item} hero />
      <div className="hero-shade" />
      <div className="section">
        <Link className="crumb" href={"/" + lang}>
          {ar ? "الرئيسية" : "Home"}
        </Link>{" "}
        /{" "}
        {programme ? (
          <Link href={"/" + lang + "/programmes"}>
            {ar ? "برامجنا" : "Our programmes"}
          </Link>
        ) : (
          "CAHD"
        )}
        <h1>{item.name}</h1>
        <p>{item.intro}</p>
        {item.slug === "about" && (
          <Link className="primary" href={"/" + lang + "/team"}>
            {ar ? "فريقنا" : "Our team"} ↗
          </Link>
        )}
      </div>
    </section>
  );
}
export function Documents({ items, lang }: { items: Entry[]; lang: Lang }) {
  return (
    <>
      {items.map((x) => (
        <a
          className="doc-card"
          key={x.id}
          href={
            x.pdf === "/files/profile.pdf"
              ? x.pdf
              : link(x.pdf) || href(lang, x)
          }
          download={x.pdf === "/files/profile.pdf"}
        >
          <span className="doc-icon">
            <FileText />
          </span>
          <div>
            <small>
              {x.pdf === "/files/profile.pdf" ? "PDF · English" : "PDF"}
            </small>
            <h3>{x.name}</h3>
          </div>
          <Download size={21} />
        </a>
      ))}
    </>
  );
}
export function Panels({ item, lang }: { item: Entry; lang: Lang }) {
  const ar = lang === "ar",
    all = item.panels || [],
    by = (style: string) => all.filter((x) => (x.style || "text") === style);
  return (
    <>
      {by("text").length > 0 && (
        <div className="page-sections">
          {by("text").map((p, i) => (
            <article key={i}>
              <h2>{p.name}</h2>
              <p>{p.text}</p>
            </article>
          ))}
        </div>
      )}
      {by("value").length > 0 && (
        <section className="values-section">
          <div className="values-inner">
            <h2 className="section-title">
              {ar ? "قيمنا الأساسية" : "Our core values"}
            </h2>
            <div className="values-grid">
              {by("value").map((p, i) => {
                const Icon = icons[p._key || ""] || Heart;
                return (
                  <article key={i} className="value-card">
                    <span className="value-icon">
                      <Icon size={26} strokeWidth={1.7} />
                    </span>
                    <h3>{p.name}</h3>
                    <p>{p.text}</p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}
      {by("objective").length > 0 && (
        <section className="objectives-section">
          <div className="objectives-inner">
            <h2 className="section-title">
              {ar ? "أهدافنا الاستراتيجية" : "Our strategic objectives"}
            </h2>
            <div className="objectives-grid">
              {by("objective").map((p, i) => (
                <article key={i} className="objective-card">
                  <span className="objective-num">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="objective-text">{p.name}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      {by("partner").length > 0 && (
        <section className="extras">
          <h2>{ar ? "شركاؤنا في التنمية" : "Our development partners"}</h2>
          <div className="partners-row">
            {by("partner").map((p, i) => (
              <div key={i} className="partner-card">
                {imagePath(p.photo) && (
                  <Image
                    src={p.photo!}
                    alt={p.name || ""}
                    width={180}
                    height={100}
                  />
                )}
                <small>{p.name}</small>
              </div>
            ))}
          </div>
        </section>
      )}
      {by("opportunity").length > 0 && (
        <section className="extras">
          <h2>
            {item.slug === "careers"
              ? ar
                ? "الفرص في المنظمة"
                : "Opportunities at CAHD"
              : ar
                ? "فرص الشراكة"
                : "Partnership opportunities"}
          </h2>
          <div className="opportunity-grid">
            {by("opportunity").map((p, i) => (
              <article key={i} className="opportunity-card">
                {imagePath(p.photo) && (
                  <Image width={600} height={350} src={p.photo!} alt="" />
                )}
                <div className="opportunity-card-body">
                  <h3>{p.name}</h3>
                  <p>{p.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
