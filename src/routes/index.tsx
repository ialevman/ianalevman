import { createFileRoute, Link } from "@tanstack/react-router";
import { works, CATEGORIES, SERIES, type Category } from "@/data/works";
import { CollectorsSignup, StickyBar } from "@/components/site-chrome";
import { WorkTile, SeriesCard } from "@/components/work-tile";
import { HeroVideo } from "@/components/hero-video";
import { canonical, keywordsMeta, siteLd } from "@/lib/seo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Iana Levman — Contemporary Artist, Tallinn, Estonia" },
      { name: "description", content: "Drawings, works on paper and artist films by Iana Levman, a contemporary artist based in Tallinn, exploring home, memory and belonging. Original works available from the studio." },
      { property: "og:title", content: "Iana Levman — Contemporary Artist, Tallinn, Estonia" },
      { property: "og:description", content: "Drawings, works on paper and artist films by Iana Levman, a contemporary artist based in Tallinn, exploring home, memory and belonging. Original works available from the studio." },
      { property: "og:type", content: "website" },
      keywordsMeta(),
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [canonical("/")],
    scripts: [siteLd()],
  }),
  // The chosen tab lives in the address, so coming back from a work (or after a request) keeps it.
  validateSearch: (s: Record<string, unknown>): { tab?: Category } =>
    (CATEGORIES as readonly string[]).includes(String(s.tab)) ? { tab: s.tab as Category } : {},
  component: Index,
});

type Tab = "All" | Category;

function Index() {
  const { tab: chosen } = Route.useSearch();
  const navigate = Route.useNavigate();
  const tab: Tab = chosen ?? "All";
  const setTab = (t: Tab) => navigate({ search: t === "All" ? {} : { tab: t }, replace: true, resetScroll: false });
  const list = works.filter((w) => tab === "All" || w.category === tab);

  return (
    <div>
      {/* Artist's line from the brand bible, in the bottle lettering, between the bottle and the video. */}
      <blockquote className="artist-quote mx-auto mt-8 max-w-6xl px-5 text-center md:mt-12">
        <p>“The same place feels different when you’re free to leave.”</p>
      </blockquote>
      <p className="mx-auto mt-4 max-w-2xl px-5 text-center text-base font-normal leading-relaxed md:text-lg">
        I make drawings, paintings and films about the places and things that stay with you after you leave, and about what changes when you get to choose how close to come.
      </p>
      <div className="mt-8 md:mt-12"><HeroVideo /></div>
      <p className="mx-auto mt-4 max-w-6xl px-5 text-center font-normal text-sm md:text-base" style={{ fontFamily: "var(--font-bottle-label)" }}>
        Video performance: Mirror in the mirror, 2026
      </p>

      <section data-artworks-start className="gallery-lettering mt-20">
        <StickyBar className="artworks-header">
        <div className="mx-auto max-w-6xl px-5 py-4 md:py-5">
        <h1 className="page-title text-[40px] md:text-[64px]">Artworks</h1>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-0">
          <div role="tablist" aria-label="Work categories" className="flex flex-wrap gap-x-4 gap-y-0 md:gap-x-6">
            {(["All", ...CATEGORIES] as Tab[]).map((t) => (
              <Button variant="lettering" key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                className={`ui-control h-auto min-h-11 whitespace-normal p-0 ${tab === t ? "underline decoration-1 underline-offset-[6px]" : "opacity-60 hover:opacity-100"}`}>{t}</Button>
            ))}
          </div>
          <Link to="/available" className="ui-control min-h-11 inline-flex items-center opacity-60 hover:opacity-100">Available works →</Link>
        </div>
        </div>
        </StickyBar>

        {/* Even two-column grid, grouped by medium: video first, then works on paper. */}
        <div className="mx-auto mt-12 max-w-6xl px-5">
          {CATEGORIES.filter((c) => tab === "All" || tab === c).map((c) => {
            // Works that belong to a series are shown as one series card; the series page lists them.
            const inCategory = list.filter((w) => w.category === c);
            const series = SERIES.map((sr) => ({ sr, members: inCategory.filter((w) => w.series === sr.slug) })).filter((x) => x.members.length > 0);
            const items = inCategory.filter((w) => !w.series);
            if (items.length === 0 && series.length === 0) return null;
            return (
              <div key={c} className="mb-24">
                {tab === "All" && <h2 className="ui-control mb-6 border-b border-[color:var(--ruling)] pb-3">{c}</h2>}
                <div className="grid items-start gap-x-10 gap-y-16 md:grid-cols-2">
                  {series.map(({ sr, members }) => (
                    <SeriesCard key={sr.slug} series={sr} count={members.length} lead={works.find((w) => w.slug === sr.lead) ?? members[0]!} />
                  ))}
                  {items.map((w) => <WorkTile key={w.slug} w={w} />)}
                </div>
              </div>
            );
          })}
          {list.length === 0 && <p className="text-muted-foreground">No works here yet.</p>}
        </div>
      </section>
      <CollectorsSignup />
    </div>
  );
}
