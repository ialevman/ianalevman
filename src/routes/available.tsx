import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { ARTIST, SERIES, works } from "@/data/works";
import { PinnedHeading } from "@/components/site-chrome";
import { WorkTile } from "@/components/work-tile";
import { useSold, isForSale } from "@/lib/sold";
import { canonical, keywordsMeta } from "@/lib/seo";
import { INBOX } from "@/lib/send-form";
import { track } from "@/lib/analytics";
import { Button } from "@/components/ui/button";

const DESCRIPTION = `Original paintings and works on paper by ${ARTIST} available from the studio in Tallinn, Estonia. Prices include insured worldwide delivery and a certificate of authenticity.`;

export const Route = createFileRoute("/available")({
  head: () => ({ meta: [
    { title: `Available works — ${ARTIST}` },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: `Available works — ${ARTIST}` },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    keywordsMeta(["available works", "original drawings for sale", "buy original art"]),
  ], links: [canonical("/available")] }),
  component: Available,
});

/** Every work that can be acquired now, grouped by series, with prices. The portfolio pages stay price-free.
 * Inside a series, works are split by medium under their own divider, so paintings never share a row with paper. */
const MEDIUM_ORDER = ["Paintings", "Works on Paper", "Video"] as const;

function Available() {
  const sold = useSold();
  const open = works.filter((w) => isForSale(w, sold));
  const groups = [
    // A series sold as one album shows all its drawings (without single prices) under the album's own offer.
    ...SERIES.map((s) => ({ series: s, items: s.album ? works.filter((w) => w.series === s.slug && w.available) : open.filter((w) => w.series === s.slug) })),
    { series: undefined, items: open.filter((w) => !w.series) },
  ].filter((g) => g.items.length > 0);
  return (
    <section data-artworks-start className="gallery-lettering mt-12 pb-16">
      <PinnedHeading title="Available works" />
      <div className="mx-auto max-w-6xl px-5">
        <Button asChild variant="lettering" className="ui-control mt-2 h-auto p-0"><Link to="/"><ArrowLeft aria-hidden />All works</Link></Button>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed">
          These works are available to acquire. Choose one and press Enquire, and I'll reply within a day with the
          details. Prices include insured delivery worldwide and a certificate of authenticity.{" "}
          <Link to="/collecting" className="underline underline-offset-4">How collecting works</Link>.
        </p>
        {groups.map(({ series, items }) => (
          <div key={series?.slug ?? "other"} className="mt-16">
            <div className="mb-6 border-b border-[color:var(--ruling)] pb-3">
              <h2 className="ui-control">
                {series ? <Link to="/series/$slug" params={{ slug: series.slug }} className="hover:underline">{series.title}, {series.years}</Link> : "Other works"}
              </h2>
              {series?.inquiry && (
                <p className="mt-2 text-[15px] opacity-80">
                  {series.album ? `Sold only as the whole album: ${series.album.pages} drawings, ${series.album.price}.` : "The whole album can also be acquired as one work."}{" "}
                  <a href={`mailto:${INBOX}?subject=${encodeURIComponent(series.inquiry.subject)}`} className="underline underline-offset-4" onClick={() => track("inquire_click", { series_id: series.slug, kind: "whole_series" })}>Enquire</a>
                </p>
              )}
            </div>
            {MEDIUM_ORDER.map((m) => ({ m, list: items.filter((w) => w.category === m) })).filter((g) => g.list.length > 0).map(({ m, list }, i, all) => (
              <div key={m} className={i > 0 ? "mt-16" : undefined}>
                {all.length > 1 && (
                  <h3 className="mb-5 text-[13px] uppercase tracking-[0.08em] opacity-60">{m}</h3>
                )}
                <div className="grid items-start gap-x-10 gap-y-16 md:grid-cols-2">
                  {list.map((w) => <WorkTile key={w.slug} w={w} showPrice />)}
                </div>
              </div>
            ))}
          </div>
        ))}
        {open.length === 0 && <p className="mt-12 text-muted-foreground">All works have found homes. <a href={`mailto:${INBOX}`} className="underline underline-offset-4">Write to me</a> about new work.</p>}
      </div>
    </section>
  );
}
