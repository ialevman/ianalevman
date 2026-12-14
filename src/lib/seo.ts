import { ARTIST, type Work } from "@/data/works";

/**
 * Search: one canonical address per page (the site is also reachable on *.vercel.app) and
 * schema.org data so Google knows who the artist is and what each work is.
 * Facts here must match the CV; never add unconfirmed biography.
 */
export const SITE = "https://art.ianalevman.com";

export const canonical = (path: string) => ({ rel: "canonical", href: `${SITE}${path}` });

const ld = (data: unknown) => ({ type: "application/ld+json", children: JSON.stringify(data) });

const person = {
  "@type": "Person",
  "@id": `${SITE}/#artist`,
  name: ARTIST,
  url: `${SITE}/`,
  jobTitle: "Contemporary artist",
  description: "Contemporary visual artist based in Tallinn, Estonia, working with drawing, works on paper, photography, video and performance.",
  birthDate: "1991",
  birthPlace: { "@type": "Place", name: "Artem, Russia" },
  homeLocation: { "@type": "Place", name: "Tallinn, Estonia", address: { "@type": "PostalAddress", addressLocality: "Tallinn", addressCountry: "EE" } },
  knowsAbout: ["Contemporary art", "Works on paper", "Drawing", "Colored pencil drawing", "Ink drawing", "Video art", "Video performance", "Performance", "Photography"],
  sameAs: ["https://www.instagram.com/ia_levman"],
};

export const siteLd = () =>
  ld({
    "@context": "https://schema.org",
    "@graph": [person, { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: `${ARTIST} — Contemporary Artist`, publisher: { "@id": `${SITE}/#artist` }, inLanguage: "en", keywords: SITE_KEYWORDS.join(", ") }],
  });

export function artworkLd(w: Work, forSale: boolean) {
  const euros = Number(w.price.replace(/[^\d.]/g, ""));
  return ld({
    "@context": "https://schema.org",
    "@type": w.category === "Video" ? "VideoObject" : "VisualArtwork",
    name: w.title,
    url: `${SITE}/works/${w.slug}`,
    image: `${SITE}${w.image}`,
    ...(w.category === "Video"
      ? { thumbnailUrl: `${SITE}${w.image}`, uploadDate: `${w.year}-01-01`, description: w.text || `${w.medium}, ${w.year}` }
      : { artMedium: w.medium, artworkSurface: w.medium.split(",")[0], dateCreated: String(w.year), description: w.text || undefined }),
    creator: { "@id": `${SITE}/#artist`, "@type": "Person", name: ARTIST },
    keywords: workKeywords(w).join(", "),
    ...(forSale && euros > 0
      ? { offers: { "@type": "Offer", price: euros, priceCurrency: "EUR", url: `${SITE}/works/${w.slug}` } }
      : {}),
  });
}

/**
 * Search phrases collectors and curators use. Google ignores the keywords meta tag, so the same
 * words also appear in descriptions and structured data; other engines (Bing, Yandex) still read it.
 * Keep every phrase true for this artist and these works.
 */
export const SITE_KEYWORDS = [
  "Iana Levman", "contemporary artist", "contemporary artist Estonia", "visual artist", "Estonian artist",
  "artist in Tallinn", "Tallinn artist", "Baltic contemporary art", "emerging artist", "contemporary art",
  "original art for sale", "buy original art online", "original drawings for sale", "works on paper",
  "colored pencil drawing", "ink drawing", "small original artworks", "affordable original art",
  "art collectors", "art gift", "worldwide art shipping", "certificate of authenticity",
  "video art", "video performance", "artist film",
];

export const keywordsMeta = (extra: string[] = []) => ({
  name: "keywords",
  content: [...new Set([...extra, ...SITE_KEYWORDS])].join(", "),
});

export function workKeywords(w: Work): string[] {
  if (w.category === "Paintings") return [w.title, `${w.title} ${ARTIST}`, "painting on textile", "large-scale painting", "textile art", "unstretched painting", "contemporary painting"];
  if (w.category === "Video") return [w.title, `${w.title} ${ARTIST}`, "video art", "video performance", "artist film", "contemporary video art"];
  const m = w.medium.toLowerCase();
  return [
    w.title, `${w.title} ${ARTIST}`, "original drawing", "original work on paper", "one of a kind artwork",
    ...(m.includes("colored") ? ["colored pencil drawing", "colored pencil art"] : []),
    ...(m.includes("ink") ? ["ink drawing"] : []),
    ...(m.includes("watercolor") ? ["watercolor"] : []),
    ...(m.includes("vintage paper") ? ["drawing on vintage paper"] : []),
    ...(m.includes("cardboard") ? ["drawing on cardboard"] : []),
    ...(/297 × 210|210 × 297/.test(w.size) ? ["A4 original artwork", "small artwork"] : []),
    ...(w.series === "home-is-a-place-ive-never-been" ? ["Saaremaa art", "art about home and belonging"] : []),
    ...(w.series === "nuns-album" ? ["drawing in a vintage album", "art about memory"] : []),
  ];
}
