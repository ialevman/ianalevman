import { useEffect, useState } from "react";
import { unlockVideo } from "@/lib/private-video";
import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { works, ARTIST, SERIES, albumOf } from "@/data/works";
import { INBOX } from "@/lib/send-form";
import { AcquireSheet } from "@/components/acquire-sheet";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ZoomImage } from "@/components/zoom-image";
import { useSold, isForSale } from "@/lib/sold";
import { track, trackPurchaseOnce } from "@/lib/analytics";
import { artworkLd, canonical, keywordsMeta, workKeywords } from "@/lib/seo";
import { toast } from "sonner";

/** Paper sizes collectors know: 297 × 210 mm reads as A4. */
const sizeLabel = (size: string) => (size === "297 × 210 mm" || size === "210 × 297 mm" ? `${size} (A4)` : size);

export const Route = createFileRoute("/works/$slug")({
  loader: ({ params }) => {
    // Signed prints were taken down; their old addresses lead to the original drawing.
    if (params.slug.startsWith("print-")) throw redirect({ to: "/works/$slug", params: { slug: params.slug.slice(6) }, statusCode: 301 });
    const work = works.find((w) => w.slug === params.slug);
    if (!work) throw notFound();
    return { work };
  },
  head: ({ loaderData }) => {
    const w = loaderData?.work;
    const kind = w?.category === "Video" ? "video" : w?.category === "Paintings" ? "painting on textile" : "work on paper";
    const t = w ? `${w.title} (${w.year}) — ${kind} by ${ARTIST}, contemporary artist` : "Work not found";
    const offer = !w || !w.price || !w.available || w.onRequest || albumOf(w)
      ? ` By ${ARTIST}, contemporary artist based in Tallinn, Estonia.`
      : ` Original artwork by ${ARTIST}, contemporary artist in Tallinn, Estonia. ${w.price}, insured worldwide shipping and certificate of authenticity included.`;
    const d = w ? [w.medium, w.size && sizeLabel(w.size), w.duration].filter(Boolean).join(", ") + (w.text ? `. ${w.text}` : ".") + (w.shown ? ` Shown at ${w.shown}.` : "") + offer : "This work could not be found.";
    return {
      meta: [
        { title: t }, { name: "description", content: d },
        { property: "og:title", content: t }, { property: "og:description", content: d },
        { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData ? [keywordsMeta(workKeywords(loaderData.work))] : []),
      ],
      ...(loaderData ? { links: [canonical(`/works/${loaderData.work.slug}`)], scripts: [artworkLd(loaderData.work, loaderData.work.available && !loaderData.work.onRequest && !albumOf(loaderData.work))] } : {}),
    };
  },
  notFoundComponent: () => (
    <div className="mx-auto max-w-6xl px-5 py-24">
      <p>This work isn't here.</p>
      <Link to="/" className="raw-link">Back to works</Link>
    </div>
  ),
  component: WorkPage,
});

function WorkPage() {
  const { work } = Route.useLoaderData();
  useEffect(() => {
    track("artwork_view", { artwork_id: work.slug, series_id: work.series ?? "", category: work.category });
  }, [work.slug, work.series, work.category]);
  // Back from Stripe after a successful payment.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("paid") !== "1") return;
    const euros = Number(work.price.replace(/[^\d]/g, "")) || 0;
    trackPurchaseOnce(q.get("session_id") || `${work.slug}-${Date.now()}`, {
      value: euros, currency: "EUR", items: [{ item_id: work.slug, item_name: work.title, item_category: work.series ?? work.category, price: euros, quantity: 1 }],
    });
    toast("Thank you! Your payment went through. I'll email you within a day about packing and delivery.", { duration: 10000 });
    window.history.replaceState(null, "", window.location.pathname);
  }, []);
  const series = SERIES.find((s) => s.slug === work.series);
  const sold = useSold();
  const forSale = isForSale(work, sold);
  // Video works: the action button sits level with the bottom of the player.
  const wide = work.category === "Video";
  return (
    <div className="gallery-lettering mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-10 md:grid-cols-[1.6fr_1fr] md:pb-12">
      <div className="grid gap-10 self-start">
        {work.privateVideo ? (
          <PrivateVideo slug={work.slug} title={work.title} poster={work.image} w={work.w} h={work.h} />
        ) : work.video ? (
          <video src={work.video} poster={work.image} controls muted playsInline preload="metadata" width={work.w} height={work.h}
            className="fade-in h-auto w-full self-start bg-foreground" aria-label={work.title} />
        ) : work.watch ? (
          <a href={work.watch.url} target="_blank" rel="noopener noreferrer" className="group relative block self-start" aria-label={`${work.watch.label}: ${work.title}`}>
            <img src={work.image} alt={work.title} width={work.w} height={work.h} className="fade-in h-auto w-full" />
            <span className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/30">
              <span className="ui-button" style={{ background: "rgba(255,255,255,0.92)", borderColor: "white" }}>▶ {work.watch.label}</span>
            </span>
          </a>
        ) : (
          <ZoomImage src={work.image} full={work.full} alt={work.title} w={work.w} h={work.h} className="fade-in h-auto w-full" />
        )}
        {work.extra?.map((p) => (
          <ZoomImage key={p.src} src={p.src} full={p.full} alt={p.alt} w={p.w} h={p.h} loading="lazy" className="h-auto w-full" />
        ))}
      </div>
      <aside className={wide ? "flex flex-col items-start" : "md:sticky md:top-10 md:self-start"}>
        {series ? (
          <Button asChild variant="lettering" className="ui-control h-auto whitespace-normal p-0 text-left"><Link to="/series/$slug" params={{ slug: series.slug }}><ArrowLeft aria-hidden />Series: {series.title}</Link></Button>
        ) : (
          <Button asChild variant="lettering" className="ui-control h-auto p-0"><Link to="/"><ArrowLeft aria-hidden />All works</Link></Button>
        )}
        <div className="mt-8">
          <h1 className="page-title text-[32px] md:text-[44px]">{work.title}</h1>
          <div className="ui-control mt-4 flex flex-wrap gap-x-5 gap-y-1 opacity-70">
            <span>{work.year}</span>{work.size && <span>{sizeLabel(work.size)}</span>}{work.duration && <span>{work.duration}</span>}<span>{work.category}</span>
          </div>
        </div>
        {/* The artist's own line about the work, then the plain facts. */}
        {work.text && <p className="mt-6 text-lg font-normal leading-relaxed">{work.text}</p>}
        {/* Sentence case, by importance: the medium first and darker, the practical notes smaller and lighter. */}
        <div className="mt-6 flex flex-col gap-1.5">
          <span className="text-[15px] leading-snug opacity-85">{work.medium}</span>
          {work.category === "Works on Paper" && <span className="text-[13px] leading-snug opacity-50">Delivered unframed</span>}
          {work.shown && <span className="text-[13px] leading-snug opacity-50">Shown at {work.shown}</span>}
        </div>
        <div className={wide ? "pt-6 md:mt-auto" : "mt-6"}>
          {work.onRequest ? (
            <AcquireSheet work={work} />
          ) : albumOf(work) ? (
            <AlbumOffer series={albumOf(work)!} />
          ) : forSale ? (
            <>
              {/* Gallery-style: a quiet availability line, then one enquiry button. */}
              <p className="ui-control mb-5"><span className="opacity-70">Available · </span>{work.price}</p>
              <AcquireSheet work={work} />
              <Link to="/collecting" className="ui-control mt-4 block opacity-70 hover:opacity-100">How collecting works →</Link>
            </>
          ) : (
            <p className="ui-control">Sold</p>
          )}
        </div>
      </aside>
    </div>
  );
}

/** For a series sold only as one album: the album's size and price, and one enquiry link. */
function AlbumOffer({ series }: { series: NonNullable<ReturnType<typeof albumOf>> }) {
  return (
    <>
      <p className="ui-control mb-2 opacity-70">Sold only together, as {series.title}</p>
      <p className="ui-control mb-5">{series.album!.pages} drawings · {series.album!.price}</p>
      <a href={`mailto:${INBOX}?subject=${encodeURIComponent(series.inquiry?.subject ?? series.title)}`} className="ui-button inline-flex"
        onClick={() => track("inquire_click", { series_id: series.slug, kind: "whole_series" })}>Enquire about the album</a>
      <Link to="/series/$slug" params={{ slug: series.slug }} className="ui-control mt-4 block opacity-70 hover:opacity-100">About the album →</Link>
    </>
  );
}

/** Poster with a password field; after the server accepts the password the full video plays here. */
function PrivateVideo({ slug, title, poster, w, h }: { slug: string; title: string; poster: string; w: number; h: number }) {
  const [url, setUrl] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const key = `unlocked:${slug}`;
  useEffect(() => {
    try { const saved = sessionStorage.getItem(key); if (saved) void submit(saved); } catch { /* storage unavailable */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  async function submit(pw: string) {
    setBusy(true); setError(false);
    try {
      const res = await unlockVideo({ data: { slug, password: pw } });
      if (res.ok) { setUrl(res.url); try { sessionStorage.setItem(key, pw); } catch { /* ignore */ } }
      else setError(true);
    } catch { setError(true); } finally { setBusy(false); }
  }
  if (url) return <video src={url} poster={poster} controls autoPlay playsInline width={w} height={h} className="fade-in h-auto w-full bg-foreground" aria-label={title} />;
  return (
    <div className="relative">
      <img src={poster} alt={title} width={w} height={h} className="fade-in h-auto w-full brightness-[0.55]" />
      <form onSubmit={(e) => { e.preventDefault(); void submit(password); }} className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center text-white">
        <label htmlFor="video-pw" className="ui-control text-white">Private screening · enter password</label>
        <div className="flex gap-2">
          <input id="video-pw" type="password" inputMode="numeric" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-40 border-b-2 border-white bg-transparent px-1 py-1 text-center text-xl text-white outline-none placeholder:text-white/60" placeholder="Password" />
          <button type="submit" disabled={busy} className="ui-button ml-3 h-10 px-5" style={{ borderColor: "white", color: "white" }}>{busy ? "…" : "Play"}</button>
        </div>
        {error && <p role="alert" className="text-base">Wrong password</p>}
      </form>
    </div>
  );
}
