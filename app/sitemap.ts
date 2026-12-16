import { content, href, collections, origin } from "@/lib/content";
export const revalidate = 300;
export default async function sitemap() {
  const pages = await Promise.all(
    ["landing", ...collections].map(async (s) => {
      let list = await content("en", s, "", "", 0, 500);
      while (list.length && list.length % 500 === 0) {
        const more = await content("en", s, "", "", list.length, 500);
        if (!more.length) break;
        list = list.concat(more);
      }
      return list.flatMap((item) =>
        (["en", "ar"] as const).map((lang) => ({
          url: origin + href(lang, item),
        })),
      );
    }),
  );
  return pages.flat();
}
