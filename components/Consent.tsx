"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}
const key = "cahd-analytics-v2",
  id = process.env.NEXT_PUBLIC_GA_ID;
export default function Consent({ ar }: { ar: boolean }) {
  const path = usePathname();
  const [choice, set] = useState("loading");
  const allowed =
    !/^\/(ar|en)\/(sign-in|contact|partners|safeguarding|search|donate)(\/|$)/.test(
      path,
    );
  useEffect(() => {
    const read = () => {
      try {
        const c = localStorage.getItem(key);
        set(c === "yes" || c === "no" ? c : "ask");
      } catch {
        set("ask");
      }
    };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);
  const valid = id && /^G-[A-Z0-9]+$/.test(id);
  useEffect(() => {
    if (!valid || !id) return;
    const enabled = allowed && choice === "yes";
    Reflect.set(window, "ga-disable-" + id, !enabled);
    if (!enabled) {
      window.gtag?.("consent", "update", { analytics_storage: "denied" });
      return;
    }
    if (!window.gtag) {
      const queue = (window.dataLayer ??= []);
      // The Google tag queue consumes the native Arguments object.
      window.gtag = function () {
        // eslint-disable-next-line prefer-rest-params
        queue.push(arguments);
      };
      window.gtag("consent", "default", {
        analytics_storage: "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
      window.gtag("js", new Date());
      window.gtag("config", id, {
        send_page_view: false,
        allow_google_signals: false,
        cookie_domain: "none",
      });
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
      document.head.append(script);
    }
    window.gtag("consent", "update", { analytics_storage: "granted" });
    window.gtag("event", "page_view", {
      page_location: location.origin + path,
      page_referrer: "",
    });
  }, [choice, path, allowed, valid]);
  if (!valid) return null;
  function choose(v: string) {
    try {
      localStorage.setItem(key, v);
    } catch {}
    if (v !== "yes") {
      for (const c of document.cookie.split(";")) {
        const name = c.trim().split("=")[0];
        if (/^_ga($|_)/.test(name))
          document.cookie = name + "=; Path=/; Max-Age=0; SameSite=Lax";
      }
    }
    set(v);
  }
  return (
    <>
      <button className="plain" onClick={() => choose("ask")}>
        {ar ? "إعدادات التحليلات" : "Analytics settings"}
      </button>
      {choice === "ask" && (
        <aside className="consentbox">
          {ar
            ? "هل تسمح باستخدام تحليلات جوجل لقياس زيارات الموقع؟"
            : "Allow Google Analytics cookies to measure website visits?"}{" "}
          <button className="btn" onClick={() => choose("yes")}>
            {ar ? "نعم" : "Allow"}
          </button>{" "}
          <button className="btn" onClick={() => choose("no")}>
            {ar ? "رفض" : "Decline"}
          </button>
        </aside>
      )}
    </>
  );
}
