"use client";

import { useClient, useCurrentUser } from "sanity";
import { IntentLink } from "sanity/router";
import { useEffect, useRef, useState } from "react";
import { sections } from "./schema";
import {
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  CheckCircle2,
  Clock3,
  FilePenLine,
  FileText,
  FolderPlus,
  Folders,
  Globe2,
  Handshake,
  HeartPulse,
  Images,
  Info,
  LayoutTemplate,
  Newspaper,
  PanelsTopLeft,
  PenLine,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  ShieldCheck,
  UserPlus,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

type Row = {
  _id: string;
  _type: string;
  name: string | null;
  approved: boolean | null;
};
type Overview = { live: number; review: number; drafts: number; recent: Row[] };
const types = sections.map((s) => s.id);
const query = `{
 "live":count(*[_type in $types && approved && !(_id in path("drafts.**")) && !(_id in path("versions.**"))]),
 "review":count(*[_type in $types && !coalesce(approved,false) && !(_id in path("versions.**")) && !(_id in path("drafts.**"))]),
 "drafts":count(*[_type in $types && _id in path("drafts.**")]),
 "recent":*[_type in $types] | order(_updatedAt desc)[0...8]{_id,_type,"name":title.en,approved}
}`;

const icons: Record<string, LucideIcon> = {
  landing: PanelsTopLeft,
  team: Users,
  slide: LayoutTemplate,
  programmes: HeartPulse,
  projects: Folders,
  impact: BookOpen,
  news: Newspaper,
  reports: FileText,
  partners: Handshake,
  careers: BriefcaseBusiness,
  about: Info,
  safeguarding: ShieldCheck,
  gallery: Images,
  settings: Settings2,
};
const actions = [
  ["news", "Write a story", PenLine],
  ["team", "Add employee", UserPlus],
  ["projects", "Create project", FolderPlus],
] as const;
const metrics = [
  ["live", "Approved & published", CheckCircle2],
  ["drafts", "Drafts", FilePenLine],
  ["review", "Published · hidden from website", Clock3],
] as const;
function status(row: Row) {
  return row._id.startsWith("drafts.")
    ? "Draft"
    : row.approved
      ? "Live"
      : "Review";
}

// Decorative landscape, drawn locally so Studio needs no additional assets.
function Landscape() {
  return (
    <svg
      aria-hidden="true"
      className="ce-land"
      viewBox="0 0 610 240"
      preserveAspectRatio="xMaxYMax meet"
    >
      <circle cx="431" cy="118" r="110" fill="#ffdc86" opacity=".045" />
      <circle cx="431" cy="118" r="89" fill="#ffdc86" opacity=".085" />
      <circle cx="431" cy="118" r="68" fill="#ffcc73" />
      <path
        fill="#59876d"
        d="M80 221Q217 166 292 165T457 143T610 107V240H80Z"
      />
      <path fill="#356b58" d="M0 240Q164 173 246 185T388 177T610 134V240Z" />
      <path fill="#184f42" d="M57 240Q240 160 377 193T610 163V240Z" />
      <path fill="#092f2a" d="M164 240Q329 217 454 198T610 190V240Z" />
      <g fill="none" stroke="#092f2a" strokeLinecap="round">
        <path strokeWidth="8" d="M493 208Q484 180 492 152L484 126" />
        <path
          strokeWidth="4"
          d="M490 170L466 152L446 126M489 155L515 141L530 117M510 144L544 136L552 124M464 149L433 144L420 133M486 131L499 111"
        />
        <path
          strokeWidth="2"
          d="M451 131L472 120M517 141L509 116M540 137L579 129"
        />
      </g>
      <path
        fill="#092f2a"
        d="M397 132Q400 124 416 124Q422 114 446 116Q449 108 464 109Q470 100 495 103Q501 96 524 103Q541 101 551 114Q574 111 579 122Q592 124 590 130Q554 135 524 127L483 131Q456 138 397 132"
      />
      <path
        d="M281 77q8-2 13 5q4-9 13-10m7-16q6-1 10 4q4-7 11-7m-4 39q5 0 8 4q2-6 9-7"
        stroke="#ffe1a1"
        strokeWidth="2.3"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export default function Dashboard() {
  const client = useClient({ apiVersion: "2025-02-19" });
  const user = useCurrentUser();
  const [data, setData] = useState<Overview>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(true);
  const [updated, setUpdated] = useState("");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const refresh = useRef<() => void>(() => {});
  useEffect(() => {
    const api = client.withConfig({ perspective: "raw", useCdn: false });
    let active = true,
      pending = false;
    async function load() {
      if (!active || pending) return;
      pending = true;
      setBusy(true);
      try {
        const value = await api.fetch<Overview>(query, { types });
        if (active) {
          setData(value);
          setUpdated(
            new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
          );
          setError(false);
        }
      } catch {
        if (active) setError(true);
      } finally {
        pending = false;
        if (active) setBusy(false);
      }
    }
    refresh.current = load;
    void load();
    const timer = window.setInterval(load, 60_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [client]);

  const firstName = user?.name?.trim().split(/\s+/)[0];
  const rows = data?.recent.filter(
    (row) => filter === "All" || status(row) === filter,
  );
  const term = search.trim().toLowerCase();
  const matches = sections.filter((s) =>
    [s.id, s.title, s.description].some((value) =>
      value.toLowerCase().includes(term),
    ),
  );

  return (
    <div className="cahd-editor">
      <style>{styles}</style>
      <div className="ce-wrap">
        <header className="ce-hero">
          <Landscape />
          <div className="ce-top">
            <span className="ce-brand">
              CAHD <span>/</span> Editorial workspace
            </span>
            <a href="/en" target="_blank" rel="noopener noreferrer">
              <Globe2 size={16} /> View site <ArrowUpRight size={15} />
            </a>
          </div>
          <h1>Welcome{firstName ? ", " + firstName : ""}</h1>
          <div className="ce-actions">
            {actions.map(([type, label, Icon]) => (
              <IntentLink key={type} intent="create" params={{ type }}>
                <Icon size={17} />
                {label}
              </IntentLink>
            ))}
          </div>
        </header>

        <div className="ce-line">
          <h2>Content overview</h2>
          <button
            className="ce-sync"
            onClick={() => refresh.current()}
            disabled={busy}
            type="button"
            title="Refresh now · automatic updates every minute"
          >
            <RefreshCw size={15} className={busy ? "ce-spin" : ""} />
            {busy ? "Refreshing…" : error ? "Retry" : "Updated " + updated}
          </button>
        </div>
        {error && (
          <p className="ce-error" role="alert">
            Couldn’t refresh the overview.{" "}
            {data && "Showing the last successful update. "}Open Content to
            continue editing.
          </p>
        )}
        <div className="ce-stats" aria-busy={busy}>
          {metrics.map(([key, label, Icon]) => (
            <div key={key} className="ce-stat ce-panel">
              <span className={"ce-symbol ce-" + key}>
                <Icon size={23} />
              </span>
              <div>
                <strong>
                  {data ? data[key].toLocaleString() : error ? "—" : "…"}
                </strong>
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="ce-columns">
          <section className="ce-panel ce-activity">
            <div className="ce-line">
              <h2>Recently edited</h2>
              <div
                className="ce-tabs"
                role="group"
                aria-label="Filter recent edits"
              >
                {["All", "Live", "Draft", "Review"].map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={filter === value}
                    onClick={() => setFilter(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>
            </div>
            {rows?.map((row) => {
              const Icon = icons[row._type] ?? FileText;
              const state = status(row);
              return (
                <IntentLink
                  key={row._id}
                  className="ce-row"
                  intent="edit"
                  params={{
                    type: row._type,
                    id: row._id.replace(/^drafts\./, ""),
                  }}
                >
                  <span className="ce-file">
                    <Icon size={18} />
                  </span>
                  <span className="ce-copy">
                    <b dir="auto">{row.name || "Untitled"}</b>
                    <small>
                      {sections.find((s) => s.id === row._type)?.title ??
                        row._type}
                    </small>
                  </span>
                  <span className={"ce-pill ce-" + state.toLowerCase()}>
                    {state}
                  </span>
                  <ArrowUpRight className="ce-arrow" size={17} />
                </IntentLink>
              );
            })}
            {!rows?.length && (
              <p role="status" className="ce-empty">
                {!data
                  ? error
                    ? "Recent edits are unavailable."
                    : "Loading recent edits…"
                  : !data.recent.length
                    ? "No edits yet. Create your first document to get started."
                    : "No matches among the eight most recent edits."}
              </p>
            )}
          </section>
          <section className="ce-panel ce-create">
            <div className="ce-line">
              <h2>Create content</h2>
              <span className="ce-count">{matches.length} types</span>
            </div>
            <div className="ce-find">
              <Search size={17} />
              <input
                aria-label="Search content types"
                placeholder="Search content types"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearch("");
                }}
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch("")}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="ce-library">
              {matches.map((s) => {
                const Icon = icons[s.id] ?? FileText;
                return (
                  <IntentLink
                    key={s.id}
                    className="ce-type"
                    intent="create"
                    params={{ type: s.id }}
                  >
                    <Icon size={18} />
                    <span>
                      <b>{s.title}</b>
                      <small>{s.description}</small>
                    </span>
                    <Plus size={17} />
                  </IntentLink>
                );
              })}
              {!matches.length && (
                <p role="status" className="ce-empty">
                  No matching content types. Try a different search.
                </p>
              )}
            </div>
          </section>
        </div>
        <footer>
          <Info size={17} />
          <span>
            Use Content to browse, edit, unpublish or delete records. Write in
            English. For items marked Review, enable “Cleared for the public
            website” and publish again after checking permissions.
          </span>
        </footer>
      </div>
    </div>
  );
}

// All selectors are scoped to this tool, including when Studio uses a dark theme.
const styles = `
.cahd-editor{
  --ink:#16382f;--muted:#5e7069;--line:#e1e9e4;--green:#17634f;
  container-type:inline-size;height:100%;width:100%;overflow:auto;color-scheme:light;
  background:#f4f7f5;color:var(--ink);font:14px/1.45 system-ui,sans-serif;
}
.cahd-editor *{box-sizing:border-box}
.cahd-editor :is(h1,h2,p){margin:0}
.cahd-editor h2{font:650 19px/1.25 system-ui,sans-serif;letter-spacing:-.55px;color:var(--ink)}
.cahd-editor :is(button,input){font:inherit;color:inherit;background:none;border:0;padding:0;margin:0}
.cahd-editor button{cursor:pointer}
.cahd-editor button:disabled{cursor:wait}
.cahd-editor svg{flex:none}
.cahd-editor a{color:inherit;text-decoration:none}
.cahd-editor :is(button,a):focus-visible{outline:3px solid #cb8318;outline-offset:-3px}
.ce-wrap{max-width:1290px;margin:auto;padding:clamp(14px,3.2cqw,44px)}
.ce-hero{isolation:isolate;overflow:hidden;position:relative;border-radius:22px;padding:28px 36px 34px;color:white;background:linear-gradient(110deg,#0b382e 26%,#155441 64%,#29735d)}
.ce-land{position:absolute;bottom:0;right:0;height:100%;max-width:60%;z-index:-1}
.ce-top,.ce-line,.ce-actions,.ce-sync,.ce-top a,.ce-actions a,.ce-stat,.ce-row,.ce-type,.ce-find,.ce-tabs,.ce-brand{display:flex;align-items:center}
.ce-line,.ce-top{justify-content:space-between;gap:12px;flex-wrap:wrap}
.ce-brand{font-size:11px;letter-spacing:1.8px;text-transform:uppercase;font-weight:700;gap:12px;color:#e2f4e9}
.ce-brand span{color:#ffcb70}
.ce-top a,.ce-actions a{border-radius:10px;gap:9px;font-size:13px;font-weight:600;padding:12px 17px}
.ce-top a{background:#103e34de;border:1px solid #ffffff50;padding:8px 13px}
.ce-hero h1{font:500 clamp(34px,4.1cqw,52px)/1.13 Georgia,serif;letter-spacing:-1.4px;color:white;margin:22px 0 26px;overflow-wrap:anywhere;max-width:63%}
.ce-actions{gap:10px;flex-wrap:wrap}
.ce-actions a{background:#f7fff9;color:#103e34}
.ce-actions a:first-child{background:#ffcd74}
.ce-hero a:hover{background:#ffe1a1;color:#12392f}
.ce-wrap>.ce-line{margin:24px 0 13px}
.ce-sync{gap:8px;color:var(--muted)!important;font-size:12px!important;min-height:32px}
.ce-sync:hover{color:var(--green)!important;text-decoration:underline}
.ce-panel{min-width:0;background:white;border:1px solid var(--line);border-radius:17px;box-shadow:0 3px 10px #12382904}
.ce-columns,.ce-stats{display:grid;gap:18px}
.ce-stats{grid-template-columns:repeat(3,minmax(0,1fr))}
.ce-stat{gap:17px;padding:20px 23px;font-size:13px;color:var(--muted)}
.ce-stat strong{display:block;font-size:31px;line-height:1.12;letter-spacing:-1px;color:var(--ink);margin-bottom:4px;font-variant-numeric:tabular-nums}
.ce-symbol,.ce-file{display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:15px}
.ce-live{background:#e1f5e9;color:#126441}
.ce-drafts,.ce-draft{background:#ecedff;color:#4c50a1}
.ce-review{background:#fff2d8;color:#895008}
.ce-columns{grid-template-columns:1.65fr 1fr;align-items:start;margin-top:22px}
.ce-columns .ce-line{padding:20px 22px;min-height:74px}
.ce-tabs{background:#f1f5f2;border-radius:10px;padding:3px}
.ce-tabs button{padding:6px 12px;border-radius:8px;font-size:12px;font-weight:600;color:var(--muted)}
.ce-tabs button:hover{background:#e1ebe5}
.ce-tabs button[aria-pressed=true]{background:#175844;color:white}
.ce-row,.ce-type{gap:14px;padding:15px 22px;border-top:1px solid var(--line)}
.ce-row:hover,.ce-type:hover{background:#f2f9f5}
.ce-row:last-child{border-radius:0 0 16px 16px}
.ce-file{width:38px;height:38px;border-radius:11px;background:#eff5f1;color:var(--green)}
.ce-copy,.ce-type span{flex:1;min-width:0;overflow-wrap:anywhere}
.ce-columns b{display:block;font-size:14px;font-weight:620}
.ce-columns small{display:block;color:var(--muted);font-size:12px;margin-top:3px}
.ce-arrow,.ce-type>svg:last-child{color:#668077}
.ce-pill{border-radius:30px;display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:600;padding:4px 10px}
.ce-pill:before{content:"";background:currentColor;width:6px;height:6px;border-radius:50%}
.ce-count{color:var(--muted);font-size:12px}
.ce-find{margin:0 20px 16px;padding:0 12px;gap:9px;background:#f7f9f8;border:1px solid #dbe4de;border-radius:9px;color:var(--muted)}
.ce-find:focus-within{outline:2px solid var(--green)}
.ce-find input{min-width:0;flex:1;outline:none;font-size:13px;height:40px;color:var(--ink)}
.ce-find input::placeholder{color:var(--muted)}
.ce-find button{display:grid;place-items:center;width:30px;height:32px}
.ce-library{overflow:auto;max-height:530px;scrollbar-width:thin;scrollbar-color:#a7bdb1 transparent;border-radius:0 0 16px 16px}
.ce-type{align-items:flex-start;gap:12px}
.ce-type svg{margin-top:2px;color:var(--green)}
.ce-wrap footer{display:flex;gap:9px;align-items:flex-start;color:var(--muted);font-size:13px;margin:22px 2px}
.ce-empty{padding:34px 22px;color:var(--muted);text-align:center}
.ce-error{background:#fff1ec;color:#922e1b;padding:14px;border-radius:12px;margin-bottom:16px!important}
@keyframes ce-turn{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:no-preference){.ce-spin{animation:ce-turn 1s linear infinite}}
@container(max-width:960px){
 .ce-columns{grid-template-columns:1fr}
 .ce-stat{padding:16px;gap:12px}
 .ce-stat .ce-symbol{width:38px;height:38px}
 .ce-land{max-width:54%}
 .ce-hero{padding:22px}
}
@container(max-width:740px){
 .ce-stat{align-items:flex-start;flex-direction:column}
 .ce-stats{gap:9px}
 .ce-land{bottom:auto;top:0;height:auto;width:48%;max-width:none}
 .ce-top a{background:#103e34}
 .ce-brand{letter-spacing:1px;gap:7px;font-size:10px}
 .ce-actions a{padding:10px 12px}
 .ce-hero h1{max-width:58%}
}
@container(max-width:570px){
 .ce-hero{padding:18px 16px;background:linear-gradient(110deg,#0b382e,#155441)}
 .ce-top a{font-size:12px;padding:6px 9px;gap:5px}
 .ce-top a svg:first-child,.ce-arrow,.ce-file{display:none}
 .ce-land{width:210px;top:38px;right:-20px}
 .ce-hero h1{font-size:29px;max-width:65%;margin:20px 0 25px}
 .ce-actions{display:grid;grid-template-columns:1fr 1fr;gap:7px}
 .ce-actions a{justify-content:center;padding:11px 4px;gap:5px;font-size:12px}
 .ce-actions a:first-child{grid-column:1/-1}
 .ce-stat{font-size:11px;padding:12px 9px;border-radius:13px;gap:8px}
 .ce-stat strong{font-size:25px}
 .ce-columns .ce-line,.ce-row,.ce-type{padding:15px}
 .ce-columns .ce-line{min-height:0}
 .ce-line h2{font-size:17px}
 .ce-tabs{width:100%}
 .ce-tabs button{flex:1;padding:9px 4px}
 .ce-wrap>.ce-line{margin:16px 0 9px;gap:5px}
 .ce-sync{font-size:11px!important}
 .ce-find{margin:0 14px 14px}
 .ce-find input{font-size:16px}
 .ce-row{gap:7px}
 .ce-library{max-height:none}
}
@container(max-width:400px){.ce-brand{font-size:9px;letter-spacing:.5px}.ce-land{width:172px;top:48px}.ce-actions a{font-size:11px}}
`;
