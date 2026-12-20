import { Suspense } from "react";
import "./site.css";
import "./original.css";
import Link from "next/link";
import Image from "next/image";
import { labels, type Section } from "@/data/seed";
import { content, locale, origin, preview } from "@/lib/content";
import Nav from "@/components/Nav";
import Consent from "@/components/Consent";
import ActionForm from "@/components/ActionForm";
export const metadata = {
  metadataBase: new URL(origin),
  title: {
    default: "CAHD | Community Action for Health & Development",
    template: "%s | CAHD",
  },
  icons: { icon: "/images/logo.webp" },
  robots: preview ? { index: false, follow: false } : undefined,
};
export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const lang = locale((await params).lang);
  const names = Object.fromEntries(
    Object.entries(labels).map(([k, v]) => [k, v[0]]),
  ) as Record<Section, string>;
  const [contacts, landings] = await Promise.all([
    content(lang, "settings").catch(() => []),
    content(lang, "landing", "", "", 0, 100).catch(() => []),
  ]);
  const extra = landings.filter((item) => !Object.hasOwn(labels, item.slug));
  return (
    <html lang={lang} dir="ltr" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{document.documentElement.dataset.theme=localStorage.getItem('cahd-theme')==='dark'?'dark':'light'}catch{}",
          }}
        />
        <a className="skip" href="#main">
          {"Skip to content"}
        </a>
        <header>
          <div className="wrap bar">
            <Link href={"/" + lang} className="logo">
              <Image
                src="/images/logo.webp"
                width={58}
                height={55}
                alt="CAHD"
              />
            </Link>
            <Nav lang={lang} names={names} />
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="original">
          <div className="footer-main">
            <div>
              <div className="foot-logo">
                CA<span>H</span>D
              </div>
              <p>{"Together for Health, Dignity and Development."}</p>
              {contacts.map(
                (c) =>
                  c.email && (
                    <a key={c.id} href={"mailto:" + c.email}>
                      {c.email}
                    </a>
                  ),
              )}
            </div>
            {(
              [
                ["programmes", "projects", "impact"],
                ["reports", "news", "safeguarding", "gallery"],
                ["partners", "careers", "contact", "team"],
              ] as Section[][]
            ).map((group, i) => (
              <div className="footer-links" key={i}>
                <strong>{["Our work", "Resources", "Get involved"][i]}</strong>
                {group.map((k) => (
                  <Link key={k} href={"/" + lang + "/" + k}>
                    {landings.find((x) => x.slug === k)?.name || names[k]}
                  </Link>
                ))}
                {i === 2 &&
                  extra.map((x) => (
                    <Link key={x.id} href={"/" + lang + "/" + x.slug}>
                      {x.name}
                    </Link>
                  ))}
              </div>
            ))}
          </div>
          <div className="newsletter">
            <h3>{"CAHD newsletter"}</h3>
            <Suspense fallback={null}>
              <ActionForm kind="newsletter" lang={lang} />
            </Suspense>
          </div>
          <div className="foot-end">
            <span>
              © {new Date().getFullYear()} CAHD · {"South Sudan"}
              {preview ? " · DEMO" : ""}
            </span>
            <span>
              Powered by{" "}
              <a href="https://www.hypasoftware.com" translate="no">
                hypasoftware
              </a>
            </span>
            <Consent />
          </div>
          
        </footer>
      </body>
    </html>
  );
}
