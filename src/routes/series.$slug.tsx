import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { ARTIST, SERIES, seriesWorks, works } from "@/data/works";
import { PinnedHeading } from "@/components/site-chrome";
import { WorkTile } from "@/components/work-tile";
import { useSold, isForSale, soldLast } from "@/lib/sold";
import { track } from "@/lib/analytics";
import { canonical, keywordsMeta } from "@/lib/seo";
import { INBOX } from "@/lib/send-form";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/series/$slug")({
  loader: ({ params }) => {
    // The series was first published as "Cupboard"; keep old links working.
    if (params.slug === "cupboard") throw redirect({ to: "/series/$slug", params: { slug: "cardboard" }, statusCode: 301 });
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
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const sold = useSold();
  useEffect(() => { track("series_view", { series_id: series.slug }); }, [series.slug]);
  const all = seriesWorks(series.slug);
  const items = onlyAvailable ? all.filter((w) => isForSale(w, sold)) : soldLast(all, sold);
  return (
    <section data-artworks-start className="gallery-lettering mt-12 pb-16">
      <PinnedHeading title={series.title} />
      <div className="mx-auto max-w-6xl px-5">
        <Button asChild variant="lettering" className="ui-control mt-2 h-auto p-0"><Link to="/"><ArrowLeft aria-hidden />All works</Link></Button>
        <p className="ui-control mt-6 opacity-70">Series · {series.years} · {all.length} works · {series.size}</p>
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
        <label className="ui-control mt-12 flex min-h-11 cursor-pointer items-center gap-2">
          <input type="checkbox" checked={onlyAvailable} onChange={(e) => setOnlyAvailable(e.target.checked)} className="size-4 shrink-0 accent-[color:var(--foreground)]" />
          Available works
        </label>
        <div className="mt-6 grid items-start gap-x-10 gap-y-16 md:grid-cols-2">
          {items.map((w) => <WorkTile key={w.slug} w={w} showPrice={onlyAvailable} />)}
        </div>
        {items.length === 0 && <p className="text-muted-foreground">All works in this series have found homes.</p>}
      </div>
    </section>
  );
}
