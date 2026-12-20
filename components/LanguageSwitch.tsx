"use client";
import { Globe2 } from "lucide-react";
import { useEffect, useState } from "react";

type Language = "ar" | "en";
type Weglot = {
  initialize(options: Record<string, unknown>): void;
  switchTo(language: Language): void;
  getCurrentLang(): string;
  on(event: string, handler: (value: string) => void): void;
};
declare global {
  interface Window {
    Weglot?: Weglot;
  }
}
const key = process.env.NEXT_PUBLIC_WEGLOT_API_KEY;
let loading: Promise<Weglot> | undefined;

function applyLanguage(code: string) {
  const current = code === "ar" ? "ar" : "en";
  const root = document.documentElement;
  root.lang = current;
  root.dir = current === "ar" ? "rtl" : "ltr";
  try {
    localStorage.setItem("cahd-language", current);
  } catch {}
  window.dispatchEvent(new Event("cahd-language"));
}

function loadPlugin() {
  if (!loading)
    loading = new Promise<Weglot>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.weglot.com/weglot.min.js";
      script.async = true;
      script.onerror = () =>
        reject(new Error("Translation service unavailable"));
      script.onload = () => {
        const service = window.Weglot;
        if (!service) {
          reject(new Error("Missing translation plugin"));
          return;
        }
        try {
          service.on("languageChanged", applyLanguage);
          service.on("initialized", () => resolve(service));
          service.initialize({
            api_key: key,
            hide_switcher: true,
            auto_switch: false,
            dynamics: [{ value: "body" }],
            excluded_blocks: [
              {
                value:
                  "[data-wg-notranslate],textarea,input:not([type=search]),[contenteditable],.leaflet-container",
              },
            ],
            translate_search: true,
            search_forms: "form.finder",
            search_parameter: "q",
          });
        } catch (error) {
          reject(error);
        }
      };
      document.head.appendChild(script);
    });
  return loading;
}

async function change(target: Language) {
  const service = await loadPlugin();
  if (service.getCurrentLang() === target) applyLanguage(target);
  else service.switchTo(target);
}

export default function LanguageSwitch({ close }: { close: () => void }) {
  const [language, setLanguage] = useState<Language>("en");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  function request(target: Language) {
    setBusy(true);
    setFailed(false);
    change(target).catch(() => {
      setBusy(false);
      setFailed(true);
    });
  }
  useEffect(() => {
    if (!key) return;
    function sync() {
      setLanguage(document.documentElement.lang === "ar" ? "ar" : "en");
      setBusy(false);
      setFailed(false);
    }
    window.addEventListener("cahd-language", sync);
    const url = new URL(location.href);
    let arabic = url.searchParams.get("translate") === "ar";
    if (arabic) {
      url.searchParams.delete("translate");
      history.replaceState(history.state, "", url);
    } else {
      try {
        arabic = localStorage.getItem("cahd-language") === "ar";
      } catch {}
    }
    if (arabic) {
      const timer = setTimeout(() => request("ar"), 0);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("cahd-language", sync);
      };
    }
    return () => window.removeEventListener("cahd-language", sync);
  }, []);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => {
      setBusy(false);
      setFailed(true);
    }, 15000);
    return () => clearTimeout(timer);
  }, [busy]);
  if (!key) return null;
  const target = language === "ar" ? "en" : "ar";
  return (
    <span className="translation" data-wg-notranslate="">
      <button
        type="button"
        disabled={busy}
        aria-label={target === "ar" ? "العربية" : "English"}
        lang={target}
        onClick={() => {
          close();
          if (failed) {
            location.reload();
            return;
          }
          request(target);
        }}
      >
        <Globe2 size={16} />
        {busy ? "…" : target.toUpperCase()}
      </button>
      {failed && (
        <small role="alert">Translation unavailable. Click to reload.</small>
      )}
    </span>
  );
}
