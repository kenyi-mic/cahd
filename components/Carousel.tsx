"use client";
import { useState, useEffect, type ReactNode } from "react";
import { MapPin, ChevronRight, Pause, Play } from "lucide-react";
export default function Carousel({
  slides,
  ar,
}: {
  slides: ReactNode[];
  ar: boolean;
}) {
  const [index, set] = useState(0),
    [paused, pause] = useState(false),
    [hover, hold] = useState(false);
  const n = slides.length;
  useEffect(() => {
    if (n < 2 || paused || hover) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function start() {
      clearInterval(timer);
      if (!motion.matches && !document.hidden)
        timer = window.setInterval(() => set((i) => (i + 1) % n), 7000);
    }
    start();
    motion.addEventListener("change", start);
    document.addEventListener("visibilitychange", start);
    return () => {
      clearInterval(timer);
      motion.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", start);
    };
  }, [n, paused, hover]);
  return (
    <div
      className="carousel"
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) pause(true);
      }}
    >
      {slides[index % n]}
      <div className="hero-bottom">
        <span className="location">
          <MapPin size={15} />
          {ar ? "جمهورية جنوب السودان" : "Republic of South Sudan"}
        </span>
        {n > 1 && (
          <div className="pager" dir="ltr">
            <span className="slide-num">
              {String((index % n) + 1).padStart(2, "0")}{" "}
              <b>/ {String(n).padStart(2, "0")}</b>
            </span>
            {slides.map((_, i) => (
              <button
                key={i}
                aria-label={(ar ? "عرض الشريحة " : "Show slide ") + (i + 1)}
                aria-current={i === index % n}
                onClick={() => {
                  pause(true);
                  set(i);
                }}
              >
                <span />
              </button>
            ))}
            <button
              className="cycle"
              aria-label={ar ? "الشريحة التالية" : "Next slide"}
              onClick={() => {
                pause(true);
                set((index + 1) % n);
              }}
            >
              <ChevronRight size={17} />
            </button>
            <button
              className="cycle"
              aria-label={ar ? "إيقاف أو تشغيل" : "Pause or resume"}
              aria-pressed={paused}
              onClick={() => pause(!paused)}
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
