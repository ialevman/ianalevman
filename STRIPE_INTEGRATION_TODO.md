# Stripe integration — what's left to do

Card payments use Stripe's **embedded payment form** (`ui_mode: "form"`, API version `2026-03-25.dahlia`).
The buyer pays inside the Acquire panel on a work page; prices already include insured worldwide delivery.

## Values to Replace

No placeholders remain in the code. `mode`, `line_items` and `return_url` use real values:

**Files:**
- [src/lib/checkout.ts](src/lib/checkout.ts)

| Field | Current value | Notes |
|-------|---------------|-------|
| mode | `payment` | One-off sale of an original. Correct as is. |
| line_items | `price_data` built from [src/data/works.ts](src/data/works.ts) (title, year, price in EUR, image) | No Stripe Price IDs needed: each work's price comes from the site's data on the server. |
| return_url | `https://<site>/works/<slug>?paid=1` | The work page shows a thank-you message after payment. |

## Configured Parameters

These come from Stripe Checkout Studio and are set in the session call.

**Files:**
- [src/lib/checkout.ts](src/lib/checkout.ts) (server)
- [src/components/stripe-payment-form.tsx](src/components/stripe-payment-form.tsx) (browser: appearance, form)

| Parameter | Value |
|-----------|-------|
| ui_mode | `form` |
| integration_identifier | `custom_embedded_web_0001` |
| submit_type | `pay` |
| billing_address_collection | `required` |
| name_collection.individual.enabled | `true` |
| phone_number_collection.enabled | `false` |
| automatic_tax.enabled | `true` |
| shipping_address_collection.allowed_countries | 230 countries from Checkout Studio (list in `DELIVERY_COUNTRIES`) |
| appearance | theme `stripe`, labels `floating`, inputs `condensed`, primary `#0570de` |

`payment_method_collection: "always"` is **not** sent: Stripe only accepts it for subscriptions.

Changed from the previous version: `success_url` and `cancel_url` removed (replaced by `return_url`);
`phone_number_collection` changed from `true` to `false`. Added `tax_behavior: "inclusive"` on the work and the
delivery line so tax is calculated inside the listed price, never added on top.

Kept as they were: `shipping_options` (insured delivery, €0, included in price), `metadata.slug`,
`payment_intent_data` (description and slug).

## Setup

Two environment variables, in **both** Lovable (Secrets) and Vercel (Settings → Environment Variables):

| Name | Value | Where it's used |
|------|-------|-----------------|
| `STRIPE_SECRET_KEY` | `sk_test_…` (later `sk_live_…`) | Server only. Never prefix with `VITE_`. |
| `VITE_STRIPE_PUBLISHABLE_KEY` | `pk_test_…` (later `pk_live_…`) | Browser, starts the payment form. |

After adding or changing them in Vercel, redeploy the latest deployment.
Keys come from https://dashboard.stripe.com/test/apikeys. Test and live keys must match (both test or both live).

**Stripe Tax** (`automatic_tax` is on): in the Stripe Dashboard → Tax, add the business's origin address and any
tax registrations. Without that, Stripe refuses to create the payment and the panel falls back to the email request.

## Files

- `src/lib/checkout.ts` — server function that creates the Checkout Session and returns its `client_secret`.
- `src/components/stripe-payment-form.tsx` — loads Stripe.js and mounts the embedded form.
- `src/components/acquire-sheet.tsx` — Acquire panel: "Buy now" opens the form; the email request stays below.
- `src/routes/__root.tsx` — loads `https://js.stripe.com/dahlia/stripe.js` on every page (never bundled).

## How it works

1. The buyer opens Acquire and clicks **Buy now** (shown only when both keys are set).
2. The server looks up the work's price in `works.ts` and creates a Checkout Session (`ui_mode: form`).
3. Stripe's form appears in the panel: card / Apple Pay / Google Pay, name, billing and delivery address.
4. On success Stripe sends the buyer to the work page with `?paid=1`, which shows a thank-you message.
5. The payment shows in the Stripe Dashboard → Payments, with the work's slug in its metadata.

## Testing

Use test keys and the card **4242 4242 4242 4242**, any future expiry, any CVC, any postcode.
Other test cards: https://docs.stripe.com/testing

## Next steps

- Turn on email notifications for successful payments (Dashboard → Settings → Notifications).
- Mark sold works by hand in `src/data/works.ts` (`available: false`). A webhook could do this automatically later.
- Switch to live keys once Stripe has verified the account.

## Resources

- https://support.stripe.com
- https://docs.stripe.com/mcp
