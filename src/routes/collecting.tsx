import { createFileRoute, Link } from "@tanstack/react-router";
import { PinnedHeading } from "@/components/site-chrome";
import { canonical, keywordsMeta } from "@/lib/seo";
import { INBOX } from "@/lib/send-form";

const DESCRIPTION =
  "Collecting work by Iana Levman, contemporary artist in Tallinn, Estonia: how to acquire an original, insured delivery worldwide and a certificate of authenticity with every work.";

export const Route = createFileRoute("/collecting")({
  head: () => ({ meta: [
    { title: "Collecting — Iana Levman" },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: "Collecting — Iana Levman" },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" }, keywordsMeta(),
  ], links: [canonical("/collecting")] }),
  component: Collecting,
});

/** How an acquisition goes, from the first message to the work on the wall. */
const STEPS = [
  { what: "Enquire", where: "Choose a work and press Enquire, or write to me directly. I reply within a day." },
  { what: "Reserve", where: "I hold the work for you and send an invoice or a secure payment link." },
  { what: "Receive", where: "The work is packed by hand and sent insured, with tracking and a signed certificate of authenticity." },
];

/** Delivery is included in every price; only the carrier and the time differ by destination. */
const RATES = [
  { where: "Estonia", how: "DPD parcel locker or courier to your door", time: "1–2 working days" },
  { where: "European Union", how: "DPD or DHL, tracked", time: "3–7 working days" },
  { where: "Rest of the world", how: "Omniva or DHL, tracked", time: "5–14 working days" },
];

const DOCUMENTS = [
  { what: "Certificate of authenticity", where: "Signed by the artist, with the title, year, medium, size and a photograph of the work." },
  { what: "Invoice", where: "Issued in your name." },
  { what: "Customs papers", where: "For deliveries outside the EU: customs declaration and commercial invoice, prepared by the artist." },
];

function Collecting() {
  return (
    <section data-artworks-start className="mt-12 pb-16">
      <PinnedHeading title="Collecting" width="max-w-4xl" />
      <div className="mx-auto max-w-4xl px-5">
        <p className="mt-6 max-w-2xl text-lg leading-relaxed">
          Original works on paper are available directly from the studio in Tallinn. Every work is one of a kind.
          Prices include insured delivery anywhere in the world.
        </p>
        <p className="mt-4 text-lg">
          <Link to="/available" className="underline underline-offset-4">See available works →</Link>
        </p>

        <h2 className="cv-heading">How it works</h2>
        <ul className="cv-rows">
          {STEPS.map((s, i) => (
            <li key={s.what} className="cv-row shipping-row">
              <span className="cv-what">{i + 1}. {s.what}</span>
              <span className="cv-where">{s.where}</span>
            </li>
          ))}
        </ul>

        <h2 className="cv-heading">Delivery</h2>
        <ul className="cv-rows">
          {RATES.map((r) => (
            <li key={r.where} className="cv-row shipping-row">
              <span className="cv-what">{r.where}</span>
              <span>
                <span className="cv-what">Included</span>
                <span className="cv-where">{r.how} · {r.time}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 max-w-2xl text-base leading-relaxed opacity-80">
          Works on paper travel flat, in a protective sleeve between rigid boards, and leave the studio within 3–5
          working days after payment. Several works travel together in one parcel.
        </p>

        <h2 className="cv-heading">Documents</h2>
        <p className="max-w-2xl text-lg leading-relaxed">Every work comes with:</p>
        <ul className="cv-rows mt-4">
          {DOCUMENTS.map((d) => (
            <li key={d.what} className="cv-row shipping-row">
              <span className="cv-what">{d.what}</span>
              <span className="cv-where">{d.where}</span>
            </li>
          ))}
        </ul>

        <h2 className="cv-heading">Customs</h2>
        <p className="max-w-2xl text-lg leading-relaxed">
          Within the European Union there are no customs formalities. For other countries, import duties and taxes are
          set by the destination country and paid by the buyer on delivery. Works by a living artist do not need an
          export licence from Estonia.
        </p>

        <h2 className="cv-heading">Whole series and institutions</h2>
        <p className="max-w-2xl text-lg leading-relaxed">
          A series can be acquired as a whole, and institutions are welcome to ask about loans and exhibitions.{" "}
          <a href={`mailto:${INBOX}?subject=Collecting`} className="underline underline-offset-4">Write to me</a>.
        </p>
      </div>
    </section>
  );
}
