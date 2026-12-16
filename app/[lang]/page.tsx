import Carousel from "@/components/Carousel";
import { content, locale, single, origin, imagePath } from "@/lib/content";
import { meta } from "@/lib/metadata";
import { Photo, Programmes, Documents, Cards } from "@/components/Content";
import Link from "next/link";
import Rail from "@/components/Rail";
import Image from "next/image";
import {
  ArrowUpRight,
  Compass,
  Layers,
  ChartColumn,
  Handshake,
  Newspaper,
} from "lucide-react";
type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props) {
  const lang = locale((await params).lang);
  return meta(await single(lang, "landing", "home"), lang);
}
export default async function Home({ params }: Props) {
  const lang = locale((await params).lang),
    ar = lang === "ar";
  const [home, programmes, news, impact, slides, projects, reports, headings] =
    await Promise.all([
      single(lang, "landing", "home"),
      content(lang, "programmes", "", "", 0, 100),
      content(lang, "news", "", "", 0, 3),
      content(lang, "impact", "", "", 0, 3),
      content(lang, "slide", "", "", 0, 12),
      content(lang, "projects", "", "", 0, 3),
      content(lang, "reports", "profile"),
      content(lang, "landing", "", "", 0, 100),
    ]);
  const panels = home.panels || [],
    feature = panels.find((p) => p.style === "feature"),
    intro = headings.find((x) => x.slug === "about");
  const title = (s: string) => headings.find((x) => x.slug === s)?.name;
  const t = (en: string, arabic: string) => (ar ? arabic : en);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "NGO",
            name: "Community Action for Health & Development",
            url: origin,
            logo: origin + "/images/logo.webp",
          }).replace(/</g, "\\u003c"),
        }}
      />
      <div className="original">
        <Carousel
          ar={ar}
          slides={[home, ...slides].map((x, i) => (
            <section className="lead-banner" key={x.id}>
              <Photo item={x} hero={i === 0} />
              <div className="hero-shade" />
              <div className="hero-inner">
                <div className="kicker hero-label">
                  <span className="rule" />
                  {x.eyebrow || "CAHD"}
                </div>
                <h1>
                  {x.name}
                  {x.emphasis && (
                    <>
                      <br />
                      <em>{x.emphasis}</em>
                    </>
                  )}
                </h1>
                <p>{x.intro}</p>
                <div className="hero-actions">
                  <Link
                    className="primary"
                    href={
                      "/" +
                      lang +
                      "/programmes" +
                      (x.target ? "/" + x.target : "")
                    }
                  >
                    <Compass size={17} />
                    {t("Explore our work", "استكشف عملنا")}
                  </Link>
                  <Link className="outline" href={"/" + lang + "/about"}>
                    {t("About CAHD", "عن المنظمة")}
                  </Link>
                </div>
              </div>
            </section>
          ))}
        />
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
              <Link className="text-link" href={"/" + lang + "/programmes"}>
                {t("View all programmes", "عرض كل البرامج")}{" "}
                <ArrowUpRight size={16} />
              </Link>
              <Rail ar={ar} />
            </div>
          </div>
          <Programmes items={programmes} lang={lang} rail />
        </section>
        {feature && (
          <section className="feature section">
            {imagePath(feature.photo) && (
              <Image src={feature.photo!} width={750} height={450} alt="" />
            )}
            <div>
              <div className="kicker">
                <span className="rule" />
                {t("Who we are", "من نحن")}
              </div>
              <h2>{feature.name}</h2>
              <p>{intro?.intro}</p>
              <p>{feature.text}</p>
              <Link href={"/" + lang + "/about"} className="text-link">
                {t("Meet CAHD", "تعرف على المنظمة")} <ArrowUpRight size={16} />
              </Link>
            </div>
          </section>
        )}
        {[projects, impact].map(
          (items, i) =>
            items.length > 0 && (
              <section key={i} className="section resources">
                <h2>{title(i ? "impact" : "projects")}</h2>
                <Cards items={items} lang={lang} />
              </section>
            ),
        )}
        <section className="section resources">
          <div className="kicker">
            <span className="rule" />
            {t("Explore CAHD", "اكتشف المنظمة")}
          </div>
          <h2>{t("From the organization", "من المنظمة")}</h2>
          {news.length > 0 && <Cards items={news} lang={lang} />}
          <div className="resource-grid">
            <Documents items={reports} lang={lang} />
            {["projects", "impact", "news", "partners"].map((k, i) => {
              const Icon = [Layers, ChartColumn, Newspaper, Handshake][i];
              return (
                <Link key={k} className="doc-card" href={"/" + lang + "/" + k}>
                  <span className="doc-icon">
                    <Icon />
                  </span>
                  <h3>{title(k)}</h3>
                  <ArrowUpRight size={18} />
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </>
  );
}
