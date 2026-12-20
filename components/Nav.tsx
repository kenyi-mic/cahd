"use client";
import LanguageSwitch from "./LanguageSwitch";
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
} from "lucide-react";
import type { Lang, Section } from "@/data/seed";
type Props = { lang: Lang; names: Record<Section, string> };
export default function Nav({ lang, names }: Props) {
  const path = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [menu, open] = useState(false);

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
        aria-label={"Menu"}
        ref={toggle}
        onClick={() => open(!menu)}
        aria-expanded={menu}
      >
        {menu ? <X /> : <Menu />}
      </button>
      <nav className={menu ? "open" : ""}>
        {item("home")}
        {group(names.about, ["about", "team"])}
        {group("Our work", ["programmes", "projects", "impact"])}
        {item("news")}
        {group("Resources", ["reports", "news", "safeguarding", "gallery"])}
        {group("Get involved", ["partners", "careers", "contact", "donate"])}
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
          aria-label={"Switch theme"}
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
        <LanguageSwitch close={close} />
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
          {"Sign in"}
        </Link>
      </div>
    </div>
  );
}
