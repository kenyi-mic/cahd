"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import {
  ChevronDown,
  Menu,
  X,
  Search,
  UserRound,
  Heart,
  SunMoon,
  Globe2,
} from "lucide-react";
import type { Lang, Section } from "@/data/seed";
type Props = { lang: Lang; names: Record<Section, string> };
export default function Nav({ lang, names }: Props) {
  const path = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [menu, open] = useState(false);
  const ar = lang === "ar";
  function close() {
    root.current?.querySelectorAll("details").forEach((d) => (d.open = false));
    open(false);
  }
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const d = root.current?.querySelector("details[open]");
        if (d) {
          d.querySelector("summary")?.focus();
          d.removeAttribute("open");
        } else {
          close();
          toggle.current?.focus();
        }
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const item = (s: Section) => (
    <Link
      key={s}
      onClick={close}
      aria-current={(path.split("/")[2] || "home") === s ? "page" : undefined}
      href={"/" + lang + (s === "home" ? "" : "/" + s)}
    >
      {names[s]}
    </Link>
  );
  const group = (name: string, keys: Section[]) => (
    <details
      onToggle={(e) => {
        if (e.currentTarget.open)
          root.current?.querySelectorAll("details").forEach((d) => {
            if (d !== e.currentTarget) d.open = false;
          });
      }}
    >
      <summary>
        {name} <ChevronDown size={14} />
      </summary>
      <div>{keys.map(item)}</div>
    </details>
  );
  return (
    <div className="navwrap" ref={root}>
      <button
        className="icon mobile"
        aria-label={ar ? "القائمة" : "Menu"}
        ref={toggle}
        onClick={() => open(!menu)}
        aria-expanded={menu}
      >
        {menu ? <X /> : <Menu />}
      </button>
      <nav className={menu ? "open" : ""}>
        {item("home")}
        {group(names.about, ["about", "team"])}
        {group(ar ? "عملنا" : "Our work", ["programmes", "projects", "impact"])}
        {item("news")}
        {group(ar ? "الموارد" : "Resources", [
          "reports",
          "news",
          "safeguarding",
          "gallery",
        ])}
        {group(ar ? "شارك معنا" : "Get involved", [
          "partners",
          "careers",
          "contact",
          "donate",
        ])}
      </nav>
      <div className="tools">
        <Link
          className="icon"
          href={"/" + lang + "/search"}
          aria-label={names.search}
          onClick={close}
        >
          <Search size={19} />
        </Link>
        <button
          className="icon theme"
          aria-label={ar ? "المظهر" : "Switch theme"}
          onClick={() => {
            const el = document.documentElement;
            const dark = el.dataset.theme !== "dark";
            el.dataset.theme = dark ? "dark" : "light";
            try {
              localStorage.setItem("cahd-theme", el.dataset.theme);
            } catch {}
          }}
        >
          <SunMoon size={19} />
        </button>
        <Link
          onClick={close}
          href={path.replace(/^\/(en|ar)/, ar ? "/en" : "/ar")}
        >
          <Globe2 size={16} />
          {ar ? "EN" : "AR"}
        </Link>
        <Link
          className="btn gold donate"
          href={"/" + lang + "/donate"}
          onClick={close}
        >
          <Heart size={16} /> {names.donate}
        </Link>
        <Link
          prefetch={false}
          href={"/" + lang + "/sign-in"}
          onClick={close}
          className="btn signin"
        >
          <UserRound size={17} />
          {ar ? "دخول" : "Sign in"}
        </Link>
      </div>
    </div>
  );
}
