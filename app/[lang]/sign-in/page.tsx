import Link from "next/link";
import Image from "next/image";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { locale } from "@/lib/content";
export const metadata = {
  title: "CAHD Editorial",
  robots: { index: false, follow: false },
};
export default async function SignIn({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  locale((await params).lang);
  return (
    <section className="auth">
      <div className="wrap">
        <div className="authcard">
          <div className="art">
            <Image src="/images/p4.webp" fill sizes="50vw" alt="" />
            <span>CAHD　 /　 {"South Sudan"}</span>
          </div>
          <div className="login">
            <LockKeyhole size={28} />
            <div className="kicker">CAHD Editorial</div>
            <h1>{"Staff sign in"}</h1>
            <p>
              {
                "Use your invited Sanity account to manage website content, publish news and update team profiles."
              }
            </p>
            <Link prefetch={false} href="/studio" className="btn">
              {"Continue with Sanity"} <ArrowRight size={18} />
            </Link>
            <small>
              {
                "Need access? Ask the CAHD site administrator for an invitation."
              }
            </small>
          </div>
        </div>
      </div>
    </section>
  );
}
