import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PortableText } from "@portabletext/react";
import { labels, type Section } from "@/data/seed";
import {
  single,
  collections,
  locale,
  imagePath,
  link,
  origin,
  href,
  content,
} from "@/lib/content";
import { meta } from "@/lib/metadata";
import { Photo, Cards, Banner } from "@/components/Content";
type Props = {
  params: Promise<{ lang: string; section: string; slug: string }>;
};
async function load({ params }: Props) {
  const { lang: l, section: s, slug } = await params;
  const lang = locale(l);
  if (!collections.includes(s)) notFound();
  return { lang, s, item: await single(lang, s, slug) };
}
export async function generateMetadata(props: Props) {
  const { lang, s, item } = await load(props);
  return meta(item, lang, "/" + s + "/" + item.slug);
}
export default async function Detail(props: Props) {
  const { lang, s, item: x } = await load(props),
    ar = lang === "ar",
    team = s === "team",
    blog = s === "news";
  if (s === "programmes")
    return (
      <div className="original">
        <Banner item={x} lang={lang} programme />
        <section className="section interior">
          <div className="reading">
            <div className="kicker">
              <span className="rule" />
              {ar ? "نظرة عامة على البرنامج" : "Programme overview"}
            </div>
            <p>{x.bio}</p>
            <Link className="primary" href={"/" + lang + "/contact"}>
              {ar ? "تواصل مع فريقنا" : "Contact our team"}
            </Link>
          </div>
        </section>
      </div>
    );
  const pdf = x.pdf === "/files/profile.pdf" ? x.pdf : link(x.pdf);
  const more = blog
    ? (await content(lang, "news", "", "", 0, 4))
        .filter((i) => i.id !== x.id)
        .slice(0, 3)
    : [];
  return (
    <article className="wrap block">
      <Link className="more" href={"/" + lang + "/" + s}>
        ← {labels[s as Section][ar ? 1 : 0]}
      </Link>
      {blog && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BlogPosting",
              headline: x.name,
              description: x.intro,
              datePublished: x.date,
              url: origin + href(lang, x),
              author: {
                "@type": x.author ? "Person" : "Organization",
                name: x.author || "CAHD",
              },
            }).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <div className={team ? "profile" : "story"}>
        {team && (
          <div className="pic">
            <Photo item={x} />
          </div>
        )}
        <div>
          <div className="kicker">{x.role || x.category}</div>
          <h1>
            {x.prefix} {x.name}
          </h1>
          {x.department && <h3>{x.department}</h3>}
          {blog && (
            <p>
              {x.authorSlug ? (
                <Link
                  className="more"
                  href={"/" + lang + "/team/" + x.authorSlug}
                >
                  {x.author}
                </Link>
              ) : (
                x.author || "CAHD"
              )}
              　·　<time>{x.date}</time>
            </p>
          )}
          <p className="lead">{x.intro}</p>
          {!team && x.photo && (
            <div className="pic">
              <Photo item={x} hero />
            </div>
          )}
          <div className="rich">
            {x.story?.length ? (
              <PortableText
                value={x.story}
                components={{
                  marks: {
                    link: ({ value, children }) => (
                      <a href={link(value?.href)}>{children}</a>
                    ),
                  },
                  types: {
                    articleImage: ({ value }) => {
                      const src = imagePath(value.src);
                      return src ? (
                        <Image
                          width={900}
                          height={600}
                          src={src}
                          alt={value.alt || ""}
                        />
                      ) : null;
                    },
                  },
                }}
              />
            ) : (
              <p>{x.bio}</p>
            )}
          </div>
          {x.value != null && (
            <h2>
              {x.value.toLocaleString(lang)} {x.unit}
            </h2>
          )}
          {(
            [
              "location",
              "beneficiaries",
              "objectives",
              "activities",
              "results",
              "deadline",
            ] as const
          ).map(
            (k, i) =>
              x[k] && (
                <div key={k} className="panel">
                  <h3>
                    {ar
                      ? [
                          "الموقع",
                          "المستفيدون",
                          "الأهداف",
                          "الأنشطة",
                          "النتائج",
                          "الموعد النهائي",
                        ][i]
                      : [
                          "Location",
                          "People served",
                          "Objectives",
                          "Activities",
                          "Results",
                          "Closing date",
                        ][i]}
                  </h3>
                  <p>{x[k]}</p>
                </div>
              ),
          )}
          {!!x.education?.length && (
            <div className="panel">
              <h2>{ar ? "المؤهلات العلمية" : "Education"}</h2>
              {x.education.map((e, i) => (
                <p key={i}>
                  <b>{e.degree}</b>
                  <br />
                  {[e.school, e.year].filter(Boolean).join(" · ")}
                </p>
              ))}
            </div>
          )}
          <div className="actions">
            {pdf && (
              <a className="btn" href={pdf}>
                {ar ? "تحميل" : "Download"} PDF
              </a>
            )}
            {link(x.url) && (
              <a className="btn" href={link(x.url)}>
                {ar ? "زيارة الرابط" : "Visit link"} ↗
              </a>
            )}
            {x.tags?.map((t) => (
              <Link
                key={t}
                className="more"
                href={"/" + lang + "/news?q=" + encodeURIComponent(t)}
              >
                #{t}
              </Link>
            ))}
          </div>
        </div>
      </div>
      {more.length > 0 && (
        <section className="block">
          <h2>{ar ? "المزيد من الأخبار" : "More stories"}</h2>
          <Cards lang={lang} items={more} />
        </section>
      )}
    </article>
  );
}
