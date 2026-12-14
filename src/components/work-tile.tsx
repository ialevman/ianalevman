import { Link } from "@tanstack/react-router";
import { SERIES, albumOf, type Series, type Work } from "@/data/works";
import { Label } from "@/components/site-chrome";
import { useSold, isSold } from "@/lib/sold";

/**
 * One artwork in the two-column gallery grid (home, series and Available works pages).
 * Title, then "year · size", then the medium on its own line.
 * The price shows only where asked for (`showPrice`), so the portfolio pages stay price-free.
 */
export function WorkTile({ w, showPrice = false, showSeries = false, large = false }: { w: Work; showPrice?: boolean; showSeries?: boolean; large?: boolean }) {
  const c = w.category;
  const sold = isSold(w, useSold());
  return (
    <Link to="/works/$slug" params={{ slug: w.slug }} className="group block">
      <img src={w.image} alt={w.title} width={w.w} height={w.h} loading="lazy"
        className={`fade-in glass-hover h-auto w-full ${c === "Video" ? "aspect-video object-cover" : c === "Works on Paper" ? (w.w > w.h ? "aspect-[29/21] object-contain object-left-bottom" : "aspect-[21/29] max-h-[calc(100vh-220px)] object-contain object-left-bottom") : large ? "" : "aspect-[4/5] max-h-[calc(100vh-220px)] object-contain object-left-bottom"}`} />
      <div className="mt-3 flex flex-wrap items-baseline gap-x-3">
        <span className="text-[15px] font-normal group-hover:underline">{w.title}</span>
        {sold ? <Label className="gallery-caption">Sold</Label> : showPrice && w.price && !albumOf(w) ? <Label className="gallery-caption">{w.price}</Label> : null}
      </div>
      <Label className="gallery-caption mt-1">{[w.year, w.size || w.duration].filter(Boolean).join(" · ")}</Label>
      {w.medium && <Label className="gallery-caption mt-1">{w.medium}</Label>}
      {showSeries && w.series && <Label className="gallery-caption mt-1">From the series {SERIES.find((s) => s.slug === w.series)?.title}</Label>}
    </Link>
  );
}

/** A series shown as one wide card in the gallery: lead image, title, count, first lines of the statement. */
/** "28 drawings, 1 painting": what a series is made of, by medium. */
const NOUNS: Record<string, [string, string]> = { "Works on Paper": ["drawing", "drawings"], Paintings: ["painting", "paintings"], Video: ["film", "films"] };
export function seriesMakeup(members: Work[]) {
  return Object.entries(NOUNS)
    .map(([c, [one, many]]) => { const n = members.filter((w) => w.category === c).length; return n ? `${n} ${n === 1 ? one : many}` : ""; })
    .filter(Boolean).join(", ");
}

export function SeriesCard({ series, lead, members }: { series: Series; lead: Work; members: Work[] }) {
  return (
    <Link to="/series/$slug" params={{ slug: series.slug }} className="series-card group md:col-span-2">
      {/* Barely-there carpet behind the block marks it as a series rather than a single work. */}
      <div aria-hidden className="series-card-carpet" />
      <img src={series.cover?.src ?? lead.image} alt={`${series.title}, series`} width={series.cover?.w ?? lead.w} height={series.cover?.h ?? lead.h} loading="lazy"
        className="fade-in glass-hover relative aspect-[21/29] h-auto w-full max-w-[360px] object-contain object-left-bottom" />
      <div className="relative">
        <p className="ui-control opacity-70">Series · {series.years} · {seriesMakeup(members)}</p>
        <h3 className="page-title mt-3 text-[26px] group-hover:underline md:text-[32px]">{series.title}</h3>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed">{series.statement[0]}</p>
        <span className="series-more ui-control mt-6 inline-flex items-center gap-2"><span className="series-more-text">View the series</span><span aria-hidden className="series-more-arrow">→</span></span>
      </div>
    </Link>
  );
}
