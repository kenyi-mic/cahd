import { origin, preview } from "@/lib/content";
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      disallow: preview
        ? ["/"]
        : ["/studio", "/admin", "/api/", "/en/search", "/ar/search"],
    },
    sitemap: origin + "/sitemap.xml",
  };
}
