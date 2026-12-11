import { createFileRoute } from "@tanstack/react-router";
import { SERIES, works } from "@/data/works";

// Built from the same data as the gallery, so a new work or series appears here without extra steps.
const SITE = "https://art.ianalevman.com";
const PAGES = ["/", "/about", "/cv", "/press", "/available", "/collecting"];

export function sitemapXml(): string {
  const paths = [
    ...PAGES,
    ...SERIES.map((s) => `/series/${s.slug}`),
    ...works.map((w) => `/works/${w.slug}`),
  ];
  const urls = [...new Set(paths)]
    .map((p) => `  <url><loc>${SITE}${encodeURI(p)}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(sitemapXml(), {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        }),
    },
  },
});
