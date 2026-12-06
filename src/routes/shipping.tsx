import { createFileRoute } from "@tanstack/react-router";
import { PinnedHeading } from "@/components/site-chrome";

const DESCRIPTION =
  "Shipping and documents for artworks by Iana Levman: free delivery within Estonia, insured worldwide shipping, certificate of authenticity with every work.";

export const Route = createFileRoute("/shipping")({
  head: () => ({ meta: [
    { title: "Shipping — Iana Levman" },
    { name: "description", content: DESCRIPTION },
    { property: "og:title", content: "Shipping — Iana Levman" },
    { property: "og:description", content: DESCRIPTION },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Shipping,
});

/** Approximate rates for one work on paper (29 × 21 cm) sent flat with DPD; paintings are quoted per work. */
const RATES = [
  { where: "Estonia", cost: "Free", how: "DPD parcel locker or courier to your door", time: "1–2 working days" },
  { where: "Latvia, Lithuania", cost: "€8–15", how: "DPD parcel locker or courier", time: "2–4 working days" },
  { where: "European Union", cost: "€25–50", how: "DPD parcel locker or courier", time: "3–7 working days" },
  { where: "UK, USA and worldwide", cost: "On request", how: "Omniva or DHL Express, chosen for your country", time: "5–14 working days" },
];

const DOCUMENTS = [
  { what: "Certificate of authenticity", where: "Signed by the artist, with the title, year, medium, size and a photograph of the work." },
  { what: "Invoice", where: "Your receipt of purchase, issued in your name." },
  { what: "Customs papers", where: "For deliveries outside the EU: customs declaration and commercial invoice, prepared by the artist." },
];

function Shipping() {
  return (
    <section data-artworks-start className="mt-12 pb-16">
      <PinnedHeading title="Shipping" width="max-w-4xl" />
      <div className="mx-auto max-w-4xl px-5">
        <p className="mt-6 max-w-2xl text-lg leading-relaxed">
          I live and work in Tallinn, Estonia, and send works all over the world. Delivery within Estonia is free.
          Every work is packed by hand, insured for its full value and sent with tracking.
        </p>

        <h2 className="cv-heading">Delivery costs</h2>
        <ul className="cv-rows">
          {RATES.map((r) => (
            <li key={r.where} className="cv-row shipping-row">
              <span className="cv-what">{r.where}</span>
              <span>
                <span className="cv-what">{r.cost}</span>
                <span className="cv-where">{r.how} · {r.time}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-5 max-w-2xl text-base leading-relaxed opacity-80">
          Prices are for one work on paper. Several works travel together in one parcel for a single price. Paintings
          are shipped in a rigid box and quoted individually. You will know the exact cost before you pay.
        </p>

        <h2 className="cv-heading">Packing and dispatch</h2>
        <p className="max-w-2xl text-lg leading-relaxed">
          Works on paper travel flat, in a protective sleeve between rigid boards. Paintings are wrapped, given corner
          protectors and boxed. Works leave the studio within 3–5 working days after payment, and you receive a tracking
          number the same day.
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

        <p className="mt-12 text-lg">
          Questions about a particular work or delivery to your country?{" "}
          <a href="mailto:ialevman@gmail.com?subject=Shipping%20question" className="underline underline-offset-4">Write to me</a>.
        </p>
      </div>
    </section>
  );
}
