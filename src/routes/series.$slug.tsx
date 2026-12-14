import { useEffect } from "react";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { ARTIST, SERIES, seriesWorks, works } from "@/data/works";
import { PinnedHeading } from "@/components/site-chrome";
import { WorkTile, seriesMakeup } from "@/components/work-tile";
import { useSold, isForSale, soldLast } from "@/lib/sold";
import { track } from "@/lib/analytics";
import { canonical, keywordsMeta } from "@/lib/seo";
import { INBOX } from "@/lib/send-form";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/series/$slug")({
  loader: ({ params }) => {
    // The series was first published as "Cupboard", then "Cardboard"; keep old links working.
    if (params.slug === "cupboard" || params.slug === "cardboard") throw redirect({ to: "/series/$slug", params: { slug: "nuns-album" }, statusCode: 301 });
    const series = SERIES.find((s) => s.slug === params.slug);
    if (!series) throw notFound();
    return { series };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.series.title} — series by ${ARTIST}, contemporary artist` : "Series not found";
    const d = loaderData ? loaderData.series.description ?? `${loaderData.series.title}, by ${ARTIST}: ${loaderData.series.medium}, ${loaderData.series.years}.` : "This series could not be found.";
    const lead = loaderData ? works.find((w) => w.slug === loaderData.series.lead) : undefined;
    return {
      meta: [
        { title: t }, { name: "description", content: d },
        { property: "og:title", content: t }, { property: "og:description", content: d },
        { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
        ...(lead ? [{ property: "og:image", content: lead.image }] : []),
        ...(loaderData ? [keywordsMeta([loaderData.series.title, `${loaderData.series.title} ${ARTIST}`, "art series", "original drawings for sale"])] : []),
      ],
      ...(loaderData ? { links: [canonical(`/series/${loaderData.series.slug}`)] } : {}),
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-6xl px-5 py-24">
      <p>This series isn't here.</p>
      <Link to="/" className="raw-link">Back to works</Link>
    </div>
  ),
  component: SeriesPage,
});

function SeriesPage() {
  const { series } = Route.useLoaderData();
  const sold = useSold();
  useEffect(() => { track("series_view", { series_id: series.slug }); }, [series.slug]);
  const all = seriesWorks(series.slug);
  const items = soldLast(all, sold);
  const available = all.filter((w) => isForSale(w, sold)).length;
  return (
    <section data-artworks-start className="gallery-lettering mt-12 pb-16">
      <PinnedHeading title={series.title} />
      <div className="mx-auto max-w-6xl px-5">
        <Button asChild variant="lettering" className="ui-control mt-2 h-auto p-0"><Link to="/"><ArrowLeft aria-hidden />All works</Link></Button>
        <p className="ui-control mt-6 opacity-70">Series · {series.years} · {seriesMakeup(all)} · {series.size}</p>
        <div className="series-statement mt-6 max-w-2xl text-lg leading-relaxed">
          {series.statement.map((p, i) => <p key={i}>{p}</p>)}
          {series.inquiry && (
            <p>
              {series.inquiry.before}
              <a href={`mailto:${INBOX}?subject=${encodeURIComponent(series.inquiry.subject)}`} className="raw-link" onClick={() => track("inquire_click", { series_id: series.slug, kind: "whole_series" })}>{series.inquiry.link}</a>
              {series.inquiry.after}
            </p>
          )}
        </div>
        {available > 0 && <Link to="/available" className="ui-control mt-12 inline-flex min-h-11 items-center opacity-70 hover:opacity-100">{available} {available === 1 ? "work" : "works"} available →</Link>}
        <div className="mt-8 grid items-start gap-x-10 gap-y-16 md:grid-cols-2">
          {/* A painting spans both columns: about twice the width of a work on paper beside it. */}
          {items.map((w) => <div key={w.slug} className={w.category === "Paintings" ? "md:col-span-2" : undefined}><WorkTile w={w} large={w.category === "Paintings"} /></div>)}
        </div>
              </div>
    </section>
  );
}
