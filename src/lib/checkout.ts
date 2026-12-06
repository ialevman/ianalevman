import { createServerFn } from "@tanstack/react-start";
import { works } from "@/data/works";

/**
 * Stripe Checkout for works that are for sale.
 * The price always comes from src/data/works.ts on the server, never from the browser.
 * Needs one secret: STRIPE_SECRET_KEY (set in Lovable → Secrets, and in the Vercel project's Environment Variables).
 * Talks to Stripe's REST API with fetch, so it runs on the Cloudflare Worker without the Node SDK.
 */

export type ShippingZone = "EE" | "EU" | "WORLD";

/**
 * Delivery for one work on paper, matching the Shipping page.
 * The worldwide rate is an estimate for a tracked parcel with a flat work (Omniva / DHL); import duties are the buyer's.
 */
export const ZONES: Record<ShippingZone, { label: string; amount: number; countries: string[] }> = {
  EE: { label: "Estonia", amount: 0, countries: ["EE"] },
  EU: { label: "European Union", amount: 40, countries: ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"] },
  WORLD: { label: "Rest of the world", amount: 45, countries: ["AD", "AE", "AF", "AG", "AI", "AL", "AM", "AO", "AR", "AU", "AW", "AX", "AZ", "BA", "BB", "BD", "BF", "BH", "BI", "BJ", "BL", "BM", "BN", "BO", "BQ", "BR", "BS", "BT", "BW", "BZ", "CA", "CD", "CF", "CG", "CH", "CI", "CK", "CL", "CM", "CN", "CO", "CR", "CV", "CW", "DJ", "DM", "DO", "DZ", "EC", "EG", "EH", "ER", "ET", "FJ", "FK", "FO", "GA", "GB", "GD", "GE", "GF", "GG", "GH", "GI", "GL", "GM", "GN", "GP", "GQ", "GT", "GU", "GW", "GY", "HK", "HN", "HT", "ID", "IL", "IM", "IN", "IQ", "IS", "JE", "JM", "JO", "JP", "KE", "KG", "KH", "KI", "KM", "KN", "KR", "KW", "KY", "KZ", "LA", "LB", "LC", "LI", "LK", "LR", "LS", "LY", "MA", "MC", "MD", "ME", "MF", "MG", "MK", "ML", "MM", "MN", "MO", "MQ", "MR", "MS", "MU", "MV", "MW", "MX", "MY", "MZ", "NA", "NC", "NE", "NG", "NI", "NO", "NP", "NR", "NU", "NZ", "OM", "PA", "PE", "PF", "PG", "PH", "PK", "PM", "PN", "PR", "PS", "PY", "QA", "RE", "RS", "RW", "SA", "SB", "SC", "SG", "SH", "SJ", "SL", "SM", "SN", "SO", "SR", "SS", "ST", "SV", "SX", "SZ", "TC", "TD", "TG", "TH", "TJ", "TK", "TL", "TM", "TN", "TO", "TR", "TT", "TV", "TW", "TZ", "UA", "UG", "US", "UY", "UZ", "VA", "VC", "VE", "VG", "VN", "VU", "WF", "WS", "YE", "YT", "ZA", "ZM", "ZW"] },
};

function secretKey(): string | undefined {
  const env = (typeof process !== "undefined" ? process.env : {}) as Record<string, string | undefined>;
  return env["STRIPE_SECRET_KEY"] || undefined;
}

/** Whether payments are switched on (a Stripe key is set). */
export const checkoutEnabled = createServerFn({ method: "GET" }).handler(async () => ({ enabled: !!secretKey() }));

export const startCheckout = createServerFn({ method: "POST" })
  .validator((d: { slug: string; zone: ShippingZone; origin: string }) => ({
    slug: String(d.slug), zone: String(d.zone) as ShippingZone, origin: String(d.origin),
  }))
  .handler(async ({ data }) => {
    const key = secretKey();
    if (!key) return { ok: false as const, error: "not-configured" };
    const work = works.find((w) => w.slug === data.slug);
    const zone = ZONES[data.zone];
    const euros = work ? Number(work.price.replace(/[^\d]/g, "")) : 0;
    if (!work || !zone || !work.available || work.onRequest || !euros) return { ok: false as const, error: "not-for-sale" };
    if (!/^https?:\/\/[^/\s]+$/.test(data.origin)) return { ok: false as const, error: "bad-origin" };

    const p = new URLSearchParams();
    p.set("mode", "payment");
    p.set("success_url", `${data.origin}/works/${work.slug}?paid=1`);
    p.set("cancel_url", `${data.origin}/works/${work.slug}`);
    p.set("line_items[0][quantity]", "1");
    p.set("line_items[0][price_data][currency]", "eur");
    p.set("line_items[0][price_data][unit_amount]", String(euros * 100));
    p.set("line_items[0][price_data][product_data][name]", `${work.title} (${work.year}) — Iana Levman`);
    p.set("line_items[0][price_data][product_data][description]", [work.medium, work.size].filter(Boolean).join(", ") + ". Original, with a certificate of authenticity.");
    if (work.image.startsWith("/")) p.set("line_items[0][price_data][product_data][images][0]", `${data.origin}${work.image}`);
    zone.countries.forEach((c, i) => p.set(`shipping_address_collection[allowed_countries][${i}]`, c));
    p.set("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
    p.set("shipping_options[0][shipping_rate_data][fixed_amount][amount]", String(zone.amount * 100));
    p.set("shipping_options[0][shipping_rate_data][fixed_amount][currency]", "eur");
    p.set("shipping_options[0][shipping_rate_data][display_name]", zone.amount ? `Insured delivery, ${zone.label}` : "Free insured delivery in Estonia");
    p.set("phone_number_collection[enabled]", "true");
    p.set("metadata[slug]", work.slug);
    p.set("payment_intent_data[description]", `${work.title} (${work.year})`);
    p.set("payment_intent_data[metadata][slug]", work.slug);

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: p.toString(),
    });
    const json = (await res.json().catch(() => ({}))) as { url?: string; error?: { message?: string } };
    if (!res.ok || !json.url) {
      console.error("Stripe checkout failed", res.status, json.error?.message);
      return { ok: false as const, error: "stripe" };
    }
    return { ok: true as const, url: json.url };
  });
