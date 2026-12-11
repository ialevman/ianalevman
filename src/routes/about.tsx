import { createFileRoute } from "@tanstack/react-router";
import { Carpet, PinnedHeading } from "@/components/site-chrome";
import { canonical, keywordsMeta } from "@/lib/seo";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Iana Levman — Contemporary Visual Artist, Tallinn" },
      { name: "description", content: "About Iana Levman, a contemporary visual artist in Tallinn, Estonia, working across drawing, painting and video." },
      { property: "og:title", content: "About Iana Levman — Contemporary Visual Artist, Tallinn" },
      { property: "og:description", content: "About Iana Levman, a contemporary visual artist in Tallinn, Estonia, working across drawing, painting and video." },
      { property: "og:type", content: "profile" },
      { name: "twitter:card", content: "summary" }, keywordsMeta(),
    ],
    links: [canonical("/about")],
  }),
  component: About,
});

const TEXT = [
  "I grew up in the Russian Far East, surrounded by things that were constantly repaired, reused and made to look a little nicer than they actually were. At our summer house, my grandfather built a ceiling out of old doors. There was so much care and inventiveness in these improvised solutions, and they shaped my taste more than I realised.",
  "Today, I’m drawn to things I once wanted to escape, to what I call the borderline ugly: peeling paint, damaged surfaces, abandoned interiors, old photographs and objects that nobody seems to need anymore. I find a tender, slightly pathetic beauty in them, in these awkward attempts to make something ordinary look beautiful.",
  "I’m interested in what we choose to keep, what we leave behind and how our feelings about the past change over time. An object that once represented poverty or limitation can become something entirely different when we are free to choose how we live.",
  "Working across drawing, painting and video, I explore personal and inherited memories, the traces people leave behind and our changing sense of home. I collect fragments of everyday life and experiment with materials that imitate wear, damage and the passage of time.",
];

function About() {
  return (
    <div data-artworks-start className="relative mt-12 pb-16">
      <Carpet opacity={0.85} />
      {/* 900px portrait + 2×20px padding, so the title starts exactly at the picture's left edge */}
      <PinnedHeading title="About" width="max-w-[940px]" />
      <div className="relative mx-auto max-w-5xl px-5 pt-6">
        {/* The same portrait twice, the right one mirrored, so the two look towards each other. */}
        <div className="about-diptych" aria-label="Portrait of Iana Levman">
          <img src="/media/about-portrait.webp" alt="Iana Levman" width={1200} height={1200} className="h-auto w-full" />
          <img src="/media/about-portrait.webp" alt="" aria-hidden width={1200} height={1200} className="h-auto w-full -scale-x-100" />
        </div>
        <div className="mx-auto mt-12 max-w-2xl space-y-6 text-lg leading-relaxed md:text-xl">
          {TEXT.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </div>
    </div>
  );
}
