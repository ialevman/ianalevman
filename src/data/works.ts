
export type Work = {
  slug: string; title: string; year: number; medium: string;
  /** Physical size or video resolution; empty when it doesn't apply. */
  size: string;
  /** Running time for video works, shown next to the year. */
  duration?: string;
  category: Category;
  /** Stripe Payment Link URL; leave empty until created. */
  paymentLink?: string;
  price: string; available: boolean; image: string; w: number; h: number; text: string;
  /** Where the work was exhibited, shown with its facts (e.g. "Thule Koda, Kuressaare, 2025"). */
  shown?: string;
  /** Additional photos shown under the main image on the detail page (e.g. framed views). */
  extra?: { src: string; w: number; h: number; alt: string; full?: string }[];
  /** Full-resolution file loaded on the work page after the lighter `image` is shown, for close looking. */
  full?: string;
  /** Video work behind a password: the file URL comes from the server after unlocking; `image` is the poster. */
  privateVideo?: boolean;
  /** Video file played on the work page instead of the image (`image` is the poster). */
  video?: string;
  /** External page where the full work can be watched (e.g. a broadcaster). */
  watch?: { label: string; url: string };
  /** Not sold, price given on request. */
  onRequest?: boolean;
  /** Slug of the series this work belongs to (see SERIES). */
  series?: string;
};

export type Series = {
  slug: string; title: string; years: string; medium: string; size: string;
  /** Slug of the work whose image represents the series. */
  lead: string;
  /** Image for the series card when the lead work's own image doesn't suit it (e.g. an installation view). */
  cover?: { src: string; w: number; h: number };
  /** Paragraphs about the series; may be empty until the artist provides a text. */
  statement: string[];
  /** Search-result summary; always names the artist. */
  description?: string;
  /** Closing line with an email link, e.g. to ask about buying the whole album. */
  inquiry?: { before: string; link: string; after: string; subject: string };
  /** The series is sold only as one album: its works have no price of their own. */
  album?: { pages: number; price: string };
};

/** Bodies of work. Each work joins one by its `series` field; the series page lists them in the order of `works`. */
export const SERIES: Series[] = [
  {
    slug: "home-is-a-place-ive-never-been",
    title: "Home is a place I've never been",
    years: "2025–2026",
    medium: "Vintage paper and textile, colored pencils, ink, shimmer pigment",
    size: "297 × 210 mm to 2120 × 1380 mm",
    lead: "home-is-a-place-i-ve-never-been",
    statement: [
      "My great-grandmother talked about an island I had never seen. In 2025 I finally went to Saaremaa to see it for myself, with a film crew, which is not how most people visit relatives.",
      "I drew along the way, on vintage paper, in colored pencil, ink and shimmer pigment: horses, markets, friends, the light at dawn. The island didn't just match her stories. It brought me back to life. It felt as if the sorrows my family had been carrying were finally let go, through me.",
      "The drawings were made during the production of Masha Bakhtina's documentary of the same name and first shown at Thule Koda, Kuressaare, where the film premiered.",
      "After the drawings, I wanted to see whether the same language would hold at a larger scale. Strawberry tree, Friends and Rainbow carry it onto my grandmother's curtains: the same colored pencil, ink and shimmer pigment, now 2120 mm tall.",
    ],
    description: "Home is a place I've never been, by Iana Levman: drawings on vintage paper made on Saaremaa during the filming of Masha Bakhtina's documentary. Continued in 2026 at a large scale on the artist's grandmother's curtains.",
  },
  {
    slug: "nuns-album",
    title: "Nun's album",
    years: "2025",
    medium: "Cardboard, colored and metallic pencils, ink",
    size: "297 × 210 mm",
    lead: "gods-ear",
    statement: [
      "It began with cardboard. At a flea market I found an old album with thick cardboard pages, signed by a nun in 1995. I wanted to know what drawing on those pages would feel like, and the whole series grew inside that album.",
      "I drew in colored and metallic pencil and ink. Where the metallic pencil met the ink, the surface began to shimmer, almost a pigment of its own. I didn't plan it. I kept it. That accident became a method: in the next series, on vintage paper, I added the shimmer on purpose.",
    ],
    description: "Nun's album, by Iana Levman: drawings in colored and metallic pencil and ink on the thick cardboard pages of a 1995 flea-market album. Available only as the whole album of 24 drawings.",
    inquiry: {
      before: "These drawings are sold only together, as the album they were made in. Besides the pages shown here, it holds many more drawings that I chose not to include in the series, but without them the series would not exist. The whole album, 24 drawings, is €3,600 (€150 a drawing): ",
      link: "write to me",
      after: ".",
      subject: "Nun's album",
    },
    album: { pages: 24, price: "€3,600" },
  },
];

export const seriesWorks = (slug: string) => works.filter((w) => w.series === slug);

/** The album a work is sold within, when its series is sold only as a whole. */
export const albumOf = (w: Work) => SERIES.find((s) => s.slug === w.series && s.album);

export const ARTIST = "Iana Levman";

export const CATEGORIES = ["Video", "Works on Paper", "Paintings"] as const;
export type Category = (typeof CATEGORIES)[number];

export const works: Work[] = [
  { slug: "selkie", category: "Video", title: "Selkie", year: 2026, medium: "Short film, currently in post-production", size: "", duration: "30 min", price: "", available: true, onRequest: true, image: "/media/selkie-poster.webp", w: 1600, h: 900, text: "" },
  { slug: "mirror-in-the-mirror", category: "Video", title: "Mirror in the mirror", year: 2026, medium: "Video performance", size: "1920 × 1164", duration: "8 min 56 s", price: "", available: true, onRequest: true, image: "/media/mirror-in-mirror-poster.webp", w: 1600, h: 970, privateVideo: true, text: "A woman in an empty room with a worn, peeling interior talks to her own reflection in a mirror. As her monologue plays, she goes about everyday tasks, and the more habitual the gestures, the more clearly an inner disintegration shows through. The image never stops trembling and is caught in glare. She is never seen directly, only as the reflection of a reflection." },
  { slug: "strawberry-tree", category: "Paintings", title: "Strawberry tree", year: 2026, medium: "Grandmother's curtain, colored pencils, industrial paint, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "2120 × 1380 mm", price: "€2,400", available: true, image: "/media/works/strawberry-tree.webp", full: "/media/works/strawberry-tree-full.webp", w: 1600, h: 1736, text: "", extra: [
    { src: "/media/works/strawberry-tree-detail-1.webp", full: "/media/works/strawberry-tree-detail-1-full.webp", w: 1600, h: 2400, alt: "Strawberry tree, detail: the tree" },
    { src: "/media/works/strawberry-tree-detail-2.webp", full: "/media/works/strawberry-tree-detail-2-full.webp", w: 1600, h: 2400, alt: "Strawberry tree, detail: the green field and the red line" },
    { src: "/media/works/strawberry-tree-detail-3.webp", full: "/media/works/strawberry-tree-detail-3-full.webp", w: 1600, h: 2400, alt: "Strawberry tree, detail: the lower left corner of the window" },
  ] },
  { slug: "friends-2026", category: "Paintings", title: "Friends", year: 2026, medium: "Grandmother's curtain, colored pencils, industrial paint, engobe, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "2120 × 1380 mm", price: "€2,200", available: true, image: "/media/works/friends-painting.webp", full: "/media/works/friends-painting-full.webp", w: 1600, h: 1737, text: "", extra: [
    { src: "/media/works/friends-painting-detail-1.webp", full: "/media/works/friends-painting-detail-1-full.webp", w: 1600, h: 2400, alt: "Friends, detail: the man in the tall hat" },
    { src: "/media/works/friends-painting-detail-2.webp", full: "/media/works/friends-painting-detail-2-full.webp", w: 1600, h: 2400, alt: "Friends, detail: the man with the yellow collar" },
    { src: "/media/works/friends-painting-detail-3.webp", full: "/media/works/friends-painting-detail-3-full.webp", w: 1600, h: 2400, alt: "Friends, detail: the book and the yellow hands" },
    { src: "/media/works/friends-painting-detail-4.webp", full: "/media/works/friends-painting-detail-4-full.webp", w: 1600, h: 2400, alt: "Friends, detail: both figures and the middle band" },
  ] },
  { slug: "rainbow", category: "Paintings", title: "Rainbow", year: 2026, medium: "Grandmother's curtain, colored pencils, industrial paint, bleach, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "2120 × 1380 mm", price: "€2,200", available: true, image: "/media/works/rainbow.webp", full: "/media/works/rainbow-full.webp", w: 1600, h: 1736, text: "", extra: [
    { src: "/media/works/rainbow-detail-1.webp", full: "/media/works/rainbow-detail-1-full.webp", w: 1600, h: 2400, alt: "Rainbow, detail: the dark field meeting the blue" },
    { src: "/media/works/rainbow-detail-2.webp", full: "/media/works/rainbow-detail-2-full.webp", w: 1600, h: 2400, alt: "Rainbow, detail: the rainbow line" },
    { src: "/media/works/rainbow-detail-3.webp", full: "/media/works/rainbow-detail-3-full.webp", w: 1600, h: 2400, alt: "Rainbow, detail: the lower edge of the dark shape" },
  ] },
  { slug: "home-is-a-place-ive-never-been", category: "Video", title: "Home is a place I've never been", year: 2025, medium: "Documentary film (dir. Masha Bakhtina), with Iana Levman", size: "", duration: "30 min", price: "", available: true, onRequest: true, image: "/media/home-film-poster.webp", w: 900, h: 506, watch: { label: "Watch on Jupiter TV", url: "https://jupiter.err.ee/1609988167/kodu-on-koht-kus-ma-kunagi-olnud-ei-ole" }, text: "A documentary about searching for roots and belonging: Iana grew up in Vladivostok, far from Estonia, and follows her great-grandmother's stories back to Saaremaa. Premiered at Thule Koda, Kuressaare, in 2025; screened at Sõprus Cinema, Tallinn, and broadcast on ERR Jupiter and ETV+." },
  { slug: "as-it-was", category: "Video", title: "As it was", year: 2025, medium: "Video performance", size: "1280 × 720", duration: "3 min 16 s", price: "", available: true, onRequest: true, image: "/media/as-it-was-poster.webp", w: 1280, h: 720, video: "/media/as-it-was.mp4", text: "A table covered with a stained old cloth and everyday things. One by one the objects are removed, the cloth is replaced with a clean white one, and everything is returned just as it was. Nothing in the past has changed, yet everything looks different." },
  { slug: "gods-ear", category: "Works on Paper", title: "God's ear", year: 2025, medium: "Cardboard, colored and metallic pencils, ink, watercolor", series: "nuns-album", size: "297 × 210 mm", price: "€320", available: true, image: "/media/works/gods-ear.webp", w: 634, h: 994, text: "Something that is always listening.", extra: [{ src: "/media/works/gods-ear-framed.webp", w: 800, h: 1200, alt: "God's ear shown framed (frame for presentation only)" }] },
  { slug: "entity", category: "Works on Paper", title: "Entity", year: 2025, medium: "Cardboard, colored and metallic pencils, ink", series: "nuns-album", size: "297 × 210 mm", price: "€315", available: true, image: "/media/works/entity.webp", w: 570, h: 832, text: "", extra: [{ src: "/media/works/entity-framed.webp", w: 800, h: 1200, alt: "Entity shown framed (frame for presentation only)" }] },
  { slug: "untitled-2", category: "Works on Paper", title: "Untitled", year: 2025, medium: "Cardboard, colored and metallic pencils, ink", series: "nuns-album", size: "297 × 210 mm", price: "€305", available: true, image: "/media/works/untitled-2.webp", w: 900, h: 1253, text: "" },
  { slug: "untitled-3", category: "Works on Paper", title: "Untitled", year: 2025, medium: "Cardboard, colored and metallic pencils, ink", series: "nuns-album", size: "297 × 210 mm", price: "€295", available: true, image: "/media/works/untitled-3.webp", w: 887, h: 1300, text: "" },
  { slug: "untitled-4", category: "Works on Paper", title: "Untitled", year: 2025, medium: "Cardboard, colored and metallic pencils, ink", series: "nuns-album", size: "297 × 210 mm", price: "€320", available: true, image: "/media/works/untitled-4.webp", w: 847, h: 1300, text: "" },
  { slug: "untitled-5", category: "Works on Paper", title: "Untitled", year: 2025, medium: "Cardboard, colored and metallic pencils, ink", series: "nuns-album", size: "297 × 210 mm", price: "€280", available: true, image: "/media/works/untitled-5.webp", w: 894, h: 1300, text: "" },
  { slug: "untitled-6", category: "Works on Paper", title: "Untitled", year: 2025, medium: "Cardboard, colored and metallic pencils, ink", series: "nuns-album", size: "297 × 210 mm", price: "€300", available: true, image: "/media/works/untitled-6.webp", w: 825, h: 1300, text: "" },
  { slug: "red-horses-at-dawn", category: "Works on Paper", title: "Red horses at dawn", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€310", available: true, image: "/media/works/red-horses-at-dawn.webp", w: 855, h: 1236, text: "Horses don't care about your family history.", shown: "Thule Koda, Kuressaare, 2025", extra: [{ src: "/media/works/red-horses-at-dawn-framed.webp", w: 800, h: 1200, alt: "Red horses at dawn shown framed (frame for presentation only)" }] },
  { slug: "saaremaa-friends", category: "Works on Paper", title: "Friends", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€315", available: true, image: "/media/works/saaremaa-friends.webp", w: 759, h: 1165, text: "", shown: "Thule Koda, Kuressaare, 2025", extra: [{ src: "/media/works/saaremaa-friends-framed.webp", w: 800, h: 1200, alt: "Saaremaa friends shown framed (frame for presentation only)" }] },
  { slug: "vegetables-at-the-market", category: "Works on Paper", title: "At the market", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€310", available: true, image: "/media/works/vegetables-at-the-market.webp", w: 833, h: 1182, text: "", shown: "Thule Koda, Kuressaare, 2025", extra: [{ src: "/media/works/vegetables-at-the-market-framed.webp", w: 800, h: 1200, alt: "Vegetables at the market shown framed (frame for presentation only)" }] },
  { slug: "kitchen-window", category: "Works on Paper", title: "Kitchen window", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€310", available: true, image: "/media/works/kitchen-window.webp", w: 692, h: 1046, text: "", shown: "Thule Koda, Kuressaare, 2025", extra: [{ src: "/media/works/kitchen-window-framed.webp", w: 800, h: 1200, alt: "Kitchen window shown framed (frame for presentation only)" }] },
  { slug: "ancestor", category: "Works on Paper", title: "Ancestor", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€300", available: true, image: "/media/works/ancestor.webp", w: 818, h: 1170, text: "", shown: "Thule Koda, Kuressaare, 2025", extra: [{ src: "/media/works/ancestor-framed.webp", w: 800, h: 1200, alt: "Ancestor shown framed (frame for presentation only)" }] },
  { slug: "saaremaa-forest", category: "Works on Paper", title: "Forest", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€320", available: true, image: "/media/works/saaremaa-forest.webp", w: 836, h: 1247, text: "", shown: "Thule Koda, Kuressaare, 2025", extra: [{ src: "/media/works/saaremaa-forest-framed.webp", w: 800, h: 1200, alt: "Saaremaa forest shown framed (frame for presentation only)" }] },
  { slug: "bouquet-of-yellow-tansy-in-a-vase", category: "Works on Paper", title: "Bouquet of yellow tansy in a vase", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€290", available: true, image: "/media/works/bouquet-of-yellow-tansy-in-a-vase.webp", w: 881, h: 1235, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "tea-between-first-and-second-dinner", category: "Works on Paper", title: "Tea between first and second dinner", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€295", available: true, image: "/media/works/tea-between-first-and-second-dinner.webp", w: 881, h: 1236, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "sunset", category: "Works on Paper", title: "Sunset", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€290", available: true, image: "/media/works/sunset.webp", w: 881, h: 1235, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "tea-party", category: "Works on Paper", title: "Tea party", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€285", available: true, image: "/media/works/tea-party.webp", w: 880, h: 1235, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "scales", category: "Works on Paper", title: "Scales", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€290", available: true, image: "/media/works/scales.webp", w: 862, h: 1212, text: "", shown: "Thule Koda, Kuressaare, 2025", extra: [{ src: "/media/works/scales-framed.webp", w: 800, h: 1200, alt: "Scales shown framed (frame for presentation only)" }] },
  { slug: "i-don-t-know-tsatsa", category: "Works on Paper", title: "I don't know, Tsatsa", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€280", available: true, image: "/media/works/i-don-t-know-tsatsa.webp", w: 881, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "windmills-by-the-road", category: "Works on Paper", title: "Windmills by the road", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€285", available: true, image: "/media/works/windmills-by-the-road.webp", w: 881, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "labyrinth-3", category: "Works on Paper", title: "Labyrinth 3", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€280", available: true, image: "/media/works/labyrinth-3.webp", w: 879, h: 1233, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "labyrinth-2", category: "Works on Paper", title: "Labyrinth 2", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€290", available: true, image: "/media/works/labyrinth-2.webp", w: 881, h: 1233, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "labyrinth-1", category: "Works on Paper", title: "Labyrinth 1", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€295", available: true, image: "/media/works/labyrinth-1.webp", w: 880, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "papa-priidu", category: "Works on Paper", title: "Papa Priidu", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€280", available: true, image: "/media/works/papa-priidu.webp", w: 890, h: 1245, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "saaremaa-2", category: "Works on Paper", title: "Saaremaa 2", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€295", available: true, image: "/media/works/saaremaa-2.webp", w: 880, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "delicacies", category: "Works on Paper", title: "Delicacies", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€285", available: true, image: "/media/works/delicacies.webp", w: 881, h: 1233, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "my-bedroom", category: "Works on Paper", title: "My bedroom", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€285", available: true, image: "/media/works/my-bedroom.webp", w: 881, h: 1236, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "the-coast-of-mandjala", category: "Works on Paper", title: "The coast of Mändjala", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€280", available: true, image: "/media/works/the-coast-of-mandjala.webp", w: 893, h: 1255, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "labyrinth-4", category: "Works on Paper", title: "Labyrinth 4", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€285", available: true, image: "/media/works/labyrinth-4.webp", w: 885, h: 1243, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "helping-hand", category: "Works on Paper", title: "Helping hand", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€290", available: true, image: "/media/works/helping-hand.webp", w: 881, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "home-is-a-place-i-ve-never-been", category: "Works on Paper", title: "Home is a place I've never been", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€295", available: true, image: "/media/works/home-is-a-place-i-ve-never-been.webp", w: 881, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "bedroom", category: "Works on Paper", title: "Bedroom", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€280", available: true, image: "/media/works/bedroom.webp", w: 881, h: 1236, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "a-corner-of-fishing-gear", category: "Works on Paper", title: "A corner of fishing gear", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€290", available: true, image: "/media/works/a-corner-of-fishing-gear.webp", w: 881, h: 1235, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "pirukad", category: "Works on Paper", title: "Pirukad", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€295", available: true, image: "/media/works/pirukad.webp", w: 881, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "pilkavlind", category: "Works on Paper", title: "Pilkavlind", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€280", available: true, image: "/media/works/pilkavlind.webp", w: 882, h: 1233, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "ohuline-mannapuder", category: "Works on Paper", title: "Õhuline mannapuder", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€285", available: true, image: "/media/works/ohuline-mannapuder.webp", w: 879, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "napoleon", category: "Works on Paper", title: "Napoleon", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€290", available: true, image: "/media/works/napoleon.webp", w: 879, h: 1233, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "saaremaa-rainbow", category: "Works on Paper", title: "Saaremaa rainbow", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€280", available: true, image: "/media/works/saaremaa-rainbow.webp", w: 881, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "blame-it-on-the-moon", category: "Works on Paper", title: "Blame it on the moon", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€295", available: true, image: "/media/works/blame-it-on-the-moon.webp", w: 882, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "laimjala-mois", category: "Works on Paper", title: "Laimjala mõis", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€280", available: true, image: "/media/works/laimjala-mois.webp", w: 880, h: 1236, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "cool-bug-with-the-beer", category: "Works on Paper", title: "Cool bug with the beer", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€290", available: true, image: "/media/works/cool-bug-with-the-beer.webp", w: 881, h: 1233, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "a-field-of-fading-poppies", category: "Works on Paper", title: "A field of fading poppies", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€280", available: true, image: "/media/works/a-field-of-fading-poppies.webp", w: 837, h: 1196, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "a-flash-in-the-night-sky", category: "Works on Paper", title: "A flash in the night sky", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€290", available: true, image: "/media/works/a-flash-in-the-night-sky.webp", w: 882, h: 1234, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "in-god-s-embrace", category: "Works on Paper", title: "In God's embrace", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€290", available: true, image: "/media/works/in-god-s-embrace.webp", w: 880, h: 1236, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "tomatoes-cucumbers-canned-meat", category: "Works on Paper", title: "Tomatoes, cucumbers, canned meat", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€295", available: true, image: "/media/works/tomatoes-cucumbers-canned-meat.webp", w: 880, h: 1236, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "narcissi", category: "Works on Paper", title: "Narcissi", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€305", available: true, image: "/media/works/narcissi.webp", w: 900, h: 1264, text: "" },
  { slug: "slingshot", category: "Works on Paper", title: "Slingshot", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€285", available: true, image: "/media/works/slingshot.webp", w: 900, h: 1187, text: "" },
  { slug: "monument", category: "Works on Paper", title: "Monument", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "297 × 210 mm", price: "€295", available: true, image: "/media/works/monument.webp", w: 768, h: 1115, text: "", shown: "Thule Koda, Kuressaare, 2025", extra: [{ src: "/media/works/monument-framed.webp", w: 800, h: 1200, alt: "Monument shown framed (frame for presentation only)" }] },
  { slug: "life", category: "Works on Paper", title: "Life", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "210 × 297 mm", price: "€295", available: true, image: "/media/works/life.webp", w: 1236, h: 880, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "it-took-me-to-eat-a-tomato", category: "Works on Paper", title: "It took me to eat a tomato", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "210 × 297 mm", price: "€290", available: true, image: "/media/works/it-took-me-to-eat-a-tomato.webp", w: 1240, h: 889, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "tuhkana-rand", category: "Works on Paper", title: "Tuhkana rand", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "210 × 297 mm", price: "€290", available: true, image: "/media/works/tuhkana-rand.webp", w: 1233, h: 880, text: "", shown: "Thule Koda, Kuressaare, 2025" },
  { slug: "blue-houses", category: "Works on Paper", title: "Blue houses", year: 2025, medium: "Vintage paper, colored pencils, ink, shimmer pigment", series: "home-is-a-place-ive-never-been", size: "210 × 297 mm", price: "€280", available: true, image: "/media/works/blue-houses.webp", w: 1236, h: 881, text: "", shown: "Thule Koda, Kuressaare, 2025" },
];

