import { createServerFn } from "@tanstack/react-start";
import { works } from "@/data/works";
import { soldSlugsFromStripe } from "@/lib/sold";

/**
 * Stripe Checkout (embedded payment form, ui_mode "form") for works that are for sale.
 * Prices already include insured delivery worldwide; the price always comes from src/data/works.ts on the server.
 * Server needs STRIPE_SECRET_KEY; the browser needs VITE_STRIPE_PUBLISHABLE_KEY (see STRIPE_INTEGRATION_TODO.md).
 * Talks to Stripe's REST API with fetch, so it runs on the Cloudflare Worker without the Node SDK.
 */

/** Shipping countries as configured in Stripe Checkout Studio. Insured delivery is included in every price. */
export const DELIVERY_COUNTRIES = [
  "CA", "MX", "US", "AG", "AI", "AW", "BB", "BL", "BM", "BQ", "BS", "BZ", "CR", "CW", "DM", "DO", "GD", "GL", "GP",
  "GT", "HN", "HT", "JM", "KN", "KY", "LC", "MF", "MQ", "MS", "NI", "PA", "PM", "PR", "SV", "SX", "TC", "TT", "VC",
  "VG", "AR", "BO", "BR", "BV", "CL", "CO", "EC", "FK", "GF", "GS", "GY", "PE", "PY", "SR", "UY", "VE", "AD", "AL",
  "AT", "AX", "BA", "BE", "BG", "BY", "CH", "CZ", "DE", "DK", "EE", "ES", "FI", "FO", "FR", "GB", "GG", "GI", "GR",
  "HR", "HU", "IE", "IM", "IS", "IT", "JE", "LI", "LT", "LU", "LV", "MC", "MD", "ME", "MK", "MT", "NL", "NO", "PL",
  "PT", "RO", "RS", "RU", "SE", "SI", "SJ", "SK", "SM", "UA", "VA", "AO", "BF", "BI", "BJ", "BW", "CD", "CF", "CG",
  "CI", "CM", "CV", "DJ", "DZ", "EG", "ER", "ET", "GA", "GH", "GM", "GN", "GQ", "GW", "IO", "KE", "KM", "LR", "LS",
  "LY", "MA", "MG", "ML", "MR", "MU", "MW", "MZ", "NA", "NE", "NG", "RE", "RW", "SC", "SH", "SL", "SN", "SO", "SS",
  "ST", "SZ", "TD", "TF", "TG", "TN", "TZ", "UG", "YT", "ZA", "ZM", "ZW", "AE", "AF", "AM", "AZ", "BD", "BH", "BN",
  "BT", "CN", "CY", "GE", "HK", "ID", "IL", "IN", "IQ", "JO", "JP", "KG", "KH", "KR", "KW", "KZ", "LA", "LB", "LK",
  "MM", "MN", "MO", "MV", "MY", "NP", "OM", "PH", "PK", "QA", "SA", "SG", "TH", "TJ", "TL", "TM", "TR", "TW", "UZ",
  "VN", "YE", "AU", "CK", "FJ", "GU", "KI", "NC", "NR", "NU", "NZ", "PF", "PG", "PN", "SB", "TK", "TO", "TV", "VU",
  "WF", "WS"
];

/** API version required by the embedded payment form (ui_mode "form"). */
const STRIPE_VERSION = "2026-03-25.dahlia";

function secretKey(): string | undefined {
  const env = (typeof process !== "undefined" ? process.env : {}) as Record<string, string | undefined>;
  return env["STRIPE_SECRET_KEY"] || undefined;
}

/** Whether payments are switched on (a Stripe key is set). */
export const checkoutEnabled = createServerFn({ method: "GET" }).handler(async () => ({ enabled: !!secretKey() }));

export const startCheckout = createServerFn({ method: "POST" })
  .validator((d: { slug: string; origin: string }) => ({ slug: String(d.slug), origin: String(d.origin) }))
  .handler(async ({ data }) => {
    const key = secretKey();
    if (!key) return { ok: false as const, error: "not-configured" };
    const work = works.find((w) => w.slug === data.slug);
    const euros = work ? Number(work.price.replace(/[^\d]/g, "")) : 0;
    if (!work || !work.available || work.onRequest || !euros) return { ok: false as const, error: "not-for-sale" };
    if (!/^https?:\/\/[^/\s]+$/.test(data.origin)) return { ok: false as const, error: "bad-origin" };
    // Never sell more copies than exist: one for an original, `stock` for a print.
    const paid = (await soldSlugsFromStripe(true)).filter((s) => s === work.slug).length;
    if (paid >= (work.stock ?? 1)) return { ok: false as const, error: "sold" };
    const isPrint = work.category === "Prints";

    const p = new URLSearchParams();
    p.set("mode", "payment");
    // Checkout Studio settings
    p.set("ui_mode", "form");
    p.set("integration_identifier", "custom_embedded_web_0001");
    p.set("submit_type", "pay");
    p.set("billing_address_collection", "required");
    p.set("name_collection[individual][enabled]", "true");
    p.set("automatic_tax[enabled]", "true");
    // Embedded form: Stripe sends the buyer here after paying (was success_url).
    p.set("return_url", `${data.origin}/works/${work.slug}?paid=1&session_id={CHECKOUT_SESSION_ID}`);
    p.set("line_items[0][quantity]", "1");
    p.set("line_items[0][price_data][currency]", "eur");
    p.set("line_items[0][price_data][unit_amount]", String(euros * 100));
    // The price on the site is final: any tax Stripe calculates is inside it, not added on top.
    p.set("line_items[0][price_data][tax_behavior]", "inclusive");
    p.set("line_items[0][price_data][product_data][name]", `${work.title} (${work.year})${isPrint ? ", signed print" : ""} — Iana Levman`);
    p.set("line_items[0][price_data][product_data][description]", [work.medium, work.size].filter(Boolean).join(", ") + (isPrint ? "." : ". Original, with a certificate of authenticity."));
    if (work.image.startsWith("/")) p.set("line_items[0][price_data][product_data][images][0]", `${data.origin}${work.image}`);
    DELIVERY_COUNTRIES.forEach((c, i) => p.set(`shipping_address_collection[allowed_countries][${i}]`, c));
    p.set("shipping_options[0][shipping_rate_data][type]", "fixed_amount");
    p.set("shipping_options[0][shipping_rate_data][fixed_amount][amount]", "0");
    p.set("shipping_options[0][shipping_rate_data][fixed_amount][currency]", "eur");
    p.set("shipping_options[0][shipping_rate_data][display_name]", "Insured delivery, included in the price");
    p.set("shipping_options[0][shipping_rate_data][tax_behavior]", "inclusive");
    p.set("phone_number_collection[enabled]", "false");
    p.set("metadata[slug]", work.slug);
    p.set("payment_intent_data[description]", `${work.title} (${work.year})${isPrint ? ", signed print" : ""}`);
    p.set("payment_intent_data[metadata][slug]", work.slug);

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded", "Stripe-Version": STRIPE_VERSION },
      body: p.toString(),
    });
    const json = (await res.json().catch(() => ({}))) as { client_secret?: string; error?: { message?: string } };
    if (!res.ok || !json.client_secret) {
      console.error("Stripe checkout failed", res.status, json.error?.message);
      return { ok: false as const, error: "stripe" };
    }
    return { ok: true as const, clientSecret: json.client_secret };
  });
