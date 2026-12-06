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
  knowsAbout: ["Contemporary art", "Works on paper", "Drawing", "Video art", "Performance"],
  sameAs: ["https://www.instagram.com/ia_levman"],
};

export const siteLd = () =>
  ld({
    "@context": "https://schema.org",
    "@graph": [person, { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: `${ARTIST} — Contemporary Artist`, publisher: { "@id": `${SITE}/#artist` } }],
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
    ...(forSale && euros > 0
      ? { offers: { "@type": "Offer", price: euros, priceCurrency: "EUR", url: `${SITE}/works/${w.slug}` } }
      : {}),
  });
}
