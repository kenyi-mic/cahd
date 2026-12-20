import "server-only";
import { createClient } from "next-sanity";
import { cache } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { demo, labels, type Lang } from "@/data/seed";
import { PUBLIC_CONTENT_QUERY } from "./query";
const str = z.string().nullish();
const record = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string().regex(/^[a-z0-9][a-z0-9-]*$/),
  section: z.string(),
  intro: str,
  photo: str,
  alt: str,
  role: str,
  prefix: str,
  department: str,
  bio: str,
  author: str,
  authorSlug: str,
  category: str,
  date: str,
  deadline: str,
  tags: z.array(z.string()).nullish(),
  featured: z.boolean().nullish(),
  phone: str,
  phoneAlt: str,
  latitude: z.number().nullish(),
  longitude: z.number().nullish(),
  eyebrow: str,
  emphasis: str,
  target: str,
  email: str,
  pdf: str,
  url: str,
  value: z.number().nullish(),
  unit: str,
  seo: str,
  description: str,
  location: str,
  beneficiaries: str,
  objectives: str,
  activities: str,
  results: str,
  panels: z
    .array(
      z.object({ name: str, text: str, style: str, photo: str, _key: str }),
    )
    .nullish(),
  education: z
    .array(z.object({ degree: str, school: str, year: z.number().nullish() }))
    .nullish(),
  story: z.array(z.looseObject({ _type: z.string() })).nullish(),
});
export type Entry = z.infer<typeof record>;
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
export const preview = !projectId && !dataset;
if (!preview && (!projectId || !dataset))
  throw Error("Set both Sanity project ID and dataset");
const client = preview
  ? null
  : createClient({
      projectId,
      dataset,
      apiVersion: "2025-02-19",
      useCdn: false,
      perspective: "published",
      token: process.env.SANITY_READ_TOKEN,
    });
export const collections = Object.keys(labels).filter(
  (k) => !["home", "contact", "search", "donate", "settings"].includes(k),
);
export function locale(lang: string): Lang {
  if (lang !== "en") notFound();
  return lang;
}
export const content = cache(
  async (
    lang: Lang,
    section: string,
    slug = "",
    q = "",
    start = 0,
    limit = 13,
  ) => {
    const params = {
      types: section === "search" ? ["landing", ...collections] : [section],
      slug,
      term: q
        .trim()
        .slice(0, 80)
        .replace(/[^\p{L}\p{N} ]/gu, "")
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((t) => t + "*")
        .join(" "),
      start,
      end: start + limit,
    };
    if (q && !params.term) return [];
    let values: unknown;
    if (client)
      values = await client.fetch(PUBLIC_CONTENT_QUERY, params, {
        ...(section === "news" || section === "search"
          ? { cache: "no-store" as const }
          : { next: { revalidate: 60, tags: ["public-content"] } }),
      });
    else {
      const { evaluate, parse } = await import("groq-js");
      values = await (
        await evaluate(parse(PUBLIC_CONTENT_QUERY, { params }), {
          dataset: demo,
          params,
        })
      ).get();
    }
    return z.array(record).parse(values);
  },
);
export const single = cache(
  async (lang: Lang, section: string, slug: string) => {
    const item = (await content(lang, section, slug, "", 0, 1))[0];
    if (!item) notFound();
    return item;
  },
);
export const origin = process.env.CAHD_SITE_URL || "http://localhost:3000";
export function href(lang: Lang, item: Entry) {
  return (
    "/" +
    lang +
    (item.section === "landing"
      ? item.slug === "home"
        ? ""
        : "/" + item.slug
      : "/" + item.section + "/" + item.slug)
  );
}
export function link(value?: string | null) {
  if (!value) return;
  try {
    const u = new URL(value);
    if (u.protocol === "https:" && !u.username && !u.password) return u.href;
  } catch {}
}
export function imagePath(src?: string | null) {
  if (
    src &&
    (/^\/images\/[a-zA-Z0-9_/-]+\.webp$/.test(src) ||
      src.startsWith(
        "https://cdn.sanity.io/images/" + projectId + "/" + dataset + "/",
      ))
  )
    return src;
}
