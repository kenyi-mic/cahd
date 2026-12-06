"use client";
import { useState, useEffect } from "react";

type Choice = "loading" | "ask" | "yes" | "no";

export default function Analytics({ id, ar }: { id?: string; ar: boolean }) {
  const [choice, setChoice] = useState<Choice>("loading");

  useEffect(() => {
    setChoice((localStorage.getItem("analytics-choice") as Choice) || "ask");
  }, []);

  // Load GA only when consent is granted and a valid id exists
  useEffect(() => {
    if (choice !== "yes" || !id || !/^G-[A-Z0-9]+$/.test(id)) return;
    if (document.getElementById("cahd-analytics")) return;

    const w = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
    w.dataLayer = w.dataLayer || [];
    const gtag = (...args: unknown[]) => {
      w.dataLayer!.push(args);
    };
    w.gtag = gtag;

    gtag("js", new Date());
    gtag("config", id, {
      page_location: location.origin + location.pathname,
      send_page_view: true,
      anonymize_ip: true, // NEW: privacy default
    });

    const script = document.createElement("script");
    script.id = "cahd-analytics";
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.appendChild(script);

    // NEW: track SPA-style navigations (Next.js client transitions)
    const onNav = () => {
      w.gtag?.("event", "page_view", {
        page_location: location.origin + location.pathname,
        page_path: location.pathname,
      });
    };
    // Next.js doesn't emit a native event; poll for URL change as a fallback
    let last = location.pathname;
    const interval = setInterval(() => {
      if (location.pathname !== last) {
        last = location.pathname;
        onNav();
      }
    }, 800);

    return () => clearInterval(interval);
  }, [choice, id]);

  // Remove GA if user revokes consent
  useEffect(() => {
    if (choice === "yes") return;
    const script = document.getElementById("cahd-analytics");
    if (script) script.remove();
    const w = window as Window & { dataLayer?: unknown[] };
    if (w.dataLayer) w.dataLayer.length = 0;
  }, [choice]);

  if (!id || choice === "loading" || choice === "yes" || choice === "no") return null;

  function select(v: "yes" | "no") {
    localStorage.setItem("analytics-choice", v);
    setChoice(v);
  }

  return (
    <aside className="tracking" role="region" aria-label={ar ? "إحصاءات الزيارات" : "Visit analytics"}>
      {ar
        ? "السماح بإحصاءات الزيارات المجهولة؟"
        : "Allow anonymous website visit statistics?"}{" "}
      <button onClick={() => select("yes")}>{ar ? "السماح" : "Allow"}</button>{" "}
      <button onClick={() => select("no")}>{ar ? "رفض" : "Decline"}</button>
    </aside>
  );
}