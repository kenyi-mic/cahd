import { origin, imagePath, type Entry } from "./content";
import type { Lang } from "@/data/seed";
export function meta(item: Entry, lang: Lang, path = "") {
  const title = item.seo || item.name,
    description = item.description || item.intro || "",
    photo = imagePath(item.photo);
  return {
    title,
    description,
    alternates: {
      canonical: "/" + lang + path,
      languages: { en: "/en" + path, ar: "/ar" + path },
    },
    openGraph: {
      title,
      description,
      url: origin + "/" + lang + path,
      images: photo ? [photo] : [],
      type:
        item.section === "news" ? ("article" as const) : ("website" as const),
    },
  };
}
