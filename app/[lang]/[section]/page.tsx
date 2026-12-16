import { notFound } from "next/navigation";
import Link from "next/link";
import {
  collections,
  content,
  locale,
  single,
  link,
  href,
} from "@/lib/content";
import { meta } from "@/lib/metadata";
import {
  Cards,
  Panels,
  Programmes,
  Banner,
  Documents,
} from "@/components/Content";
import ContactMap from "@/components/ContactMap";
import ActionForm from "@/components/ActionForm";
import { Suspense } from "react";
type Props = {
  params: Promise<{ lang: string; section: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
};
export async function generateMetadata({ params }: Props) {
  const { lang: l, section: s } = await params,
    lang = locale(l);
  if (s === "search")
    return {
      title: lang === "ar" ? "البحث" : "Search",
      robots: { index: false },
    };
  return meta(await single(lang, "landing", s), lang, "/" + s);
}
export default async function Listing({ params, searchParams }: Props) {
  const { lang: l, section: s } = await params,
    lang = locale(l),
    ar = lang === "ar";
  const search = s === "search";
  if (s === "home" || !s.match(/^[a-z0-9][a-z0-9-]*$/)) notFound();
  const custom = ![...collections, "contact", "donate", "search"].includes(s);
  const args = await searchParams,
    q = typeof args.q === "string" ? args.q.trim().slice(0, 80) : "";
  const page = Math.max(1, Math.min(1000, parseInt(args.page || "1") || 1));
  const [head, list] = await Promise.all([
    search ? null : single(lang, "landing", s),
    custom || s === "donate"
      ? []
      : content(
          lang,
          s === "contact" ? "settings" : s,
          "",
          search || s === "news" ? q : "",
          (page - 1) * (search ? 50 : 12),
          search ? 51 : 13,
        ),
  ]);
  const office = list.find((x) => x.latitude != null && x.longitude != null);
  const size = search ? 50 : 12,
    shown = list.slice(0, size);
  const pager = (n: number) =>
    "?page=" + n + (q ? "&q=" + encodeURIComponent(q) : "");
  const kind =
    s === "partners"
      ? "partnership"
      : s === "contact"
        ? "contact"
        : s === "safeguarding"
          ? "complaint"
          : s === "donate"
            ? "donate"
            : null;
  return (
    <>
      <div className="original">
        {head && <Banner item={head} lang={lang} />}
        <div className="section interior">
          {search && (
            <>
              <div className="kicker">
                <span className="rule" />
                CAHD
              </div>
              <h1>{ar ? "البحث في الموقع" : "Search the website"}</h1>
            </>
          )}
          {(search || s === "news") && (
            <form method="get" className="finder">
              <input
                type="search"
                name="q"
                maxLength={80}
                aria-label={ar ? "البحث" : "Search"}
                defaultValue={q}
                placeholder={
                  ar
                    ? "ابحث هنا…"
                    : search
                      ? "Search CAHD…"
                      : "Search stories, topics and tags…"
                }
              />
              <button className="btn">{ar ? "البحث" : "Search"}</button>
            </form>
          )}

          {search ? (
            <div className="results">
              {shown.map((x) => (
                <Link key={x.id} href={href(lang, x)}>
                  <h3>{x.name}</h3>
                  <p>{x.intro}</p>
                </Link>
              ))}
            </div>
          ) : s === "programmes" ? (
            <Programmes items={shown} lang={lang} />
          ) : s === "reports" ? (
            <div className="resource-grid">
              <Documents items={shown} lang={lang} />
            </div>
          ) : (
            s !== "contact" && <Cards items={shown} lang={lang} />
          )}
          {!custom && !list.length && !kind && !head?.panels?.length && (
            <p>
              {ar
                ? "لا توجد نتائج حالياً."
                : q
                  ? "No matching pages."
                  : "No entries published yet."}
            </p>
          )}
          <div className="actions">
            {page > 1 && (
              <Link href={pager(page - 1)} className="more">
                {ar ? "السابق" : "Previous"}
              </Link>
            )}
            {list.length > size && (
              <Link href={pager(page + 1)} className="more">
                {ar ? "التالي" : "Next"}
              </Link>
            )}
          </div>
          {s === "contact" && (
            <div className="contact-links">
              {list.map((c) => (
                <div key={c.id} className="actions">
                  {c.email && <a href={"mailto:" + c.email}>{c.email}</a>}
                  {[c.phone, c.phoneAlt].map(
                    (num) =>
                      num && (
                        <a key={num} dir="ltr" href={"tel:" + num}>
                          {num.replace(
                            /^(\+211)(\d{3})(\d{3})(\d{3})$/,
                            "$1 $2 $3 $4",
                          )}
                        </a>
                      ),
                  )}
                  {link(c.url) && <a href={link(c.url)}>{c.name}</a>}
                </div>
              ))}
            </div>
          )}
          {head && s !== "contact" && <Panels item={head} lang={lang} />}
          {kind && (
            <div className={s === "contact" ? "contact-split" : "formArea"}>
              <section>
                <h2>
                  {ar
                    ? {
                        donate: "تبرع",
                        complaint: "إرسال ملاحظات",
                        contact: "أرسل لنا رسالة",
                        partnership: "طلب شراكة",
                      }[kind]
                    : {
                        donate: "Make a donation",
                        complaint: "Confidential feedback",
                        contact: "Send us a message",
                        partnership: "Partnership enquiry",
                      }[kind]}
                </h2>
                {kind === "partnership" && (
                  <p>
                    {ar
                      ? "هل تودّ العمل معنا؟ شاركنا بعض التفاصيل وسيتواصل معك فريق الشراكات."
                      : "Interested in working with CAHD? Share a few details and our partnerships team will get in touch."}
                  </p>
                )}
                <Suspense fallback={<p>…</p>}>
                  <ActionForm kind={kind} lang={lang} />
                </Suspense>
              </section>
              {s === "contact" && office && (
                <ContactMap
                  lat={office.latitude!}
                  lon={office.longitude!}
                  ar={ar}
                />
              )}
            </div>
          )}
          {head && s === "contact" && <Panels item={head} lang={lang} />}
        </div>
      </div>
    </>
  );
}
