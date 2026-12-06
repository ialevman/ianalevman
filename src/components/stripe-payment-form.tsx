import { useEffect, useRef, useState } from "react";
import { startCheckout } from "@/lib/checkout";

/** Public key, safe in the browser. Set VITE_STRIPE_PUBLISHABLE_KEY in Lovable and Vercel. */
export const STRIPE_PUBLISHABLE_KEY = import.meta.env["VITE_STRIPE_PUBLISHABLE_KEY"] as string | undefined;

const STRIPE_JS = "https://js.stripe.com/dahlia/stripe.js";

/** Appearance configured in Stripe Checkout Studio. */
const appearance = {
  theme: "stripe",
  labels: "floating",
  inputs: "condensed",
  variables: {
    borderRadius: "4px",
    colorBackground: "#ffffff",
    colorDanger: "#df1b41",
    colorPrimary: "#0570de",
    colorSuccess: "#00c853",
    colorText: "#30313d",
    fontFamily: "default",
    fontSizeBase: "16px",
    spacingUnit: "4px",
  },
};

/* Minimal shape of the Stripe.js Checkout Form SDK used here. */
type FormEl = { mount: (el: HTMLElement) => void; unmount?: () => void; destroy?: () => void; on: (ev: "confirm", cb: (e: unknown) => void) => void };
type CheckoutSdk = {
  createForm: (o: { layout: "expanded"; expressCheckout?: { paymentMethods?: { applePay?: "auto" | "always"; googlePay?: "auto" | "always" } } }) => FormEl;
  loadActions: () => Promise<{ type: "success"; actions: { confirm: (o: { formConfirmEvent: unknown }) => Promise<unknown> } } | { type: string }>;
};
type StripeJs = { initCheckoutFormSdk: (o: { clientSecret: Promise<string>; appearance: unknown }) => CheckoutSdk };
declare global { interface Window { Stripe?: (key: string, options?: { locale?: string }) => StripeJs } }

/** Stripe.js must come from js.stripe.com (never bundled); the root layout loads it, this is a fallback. */
function loadStripeJs(): Promise<NonNullable<Window["Stripe"]>> {
  if (window.Stripe) return Promise.resolve(window.Stripe);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${STRIPE_JS}"]`);
    const s = existing ?? Object.assign(document.createElement("script"), { src: STRIPE_JS, async: true });
    s.addEventListener("load", () => (window.Stripe ? resolve(window.Stripe) : reject(new Error("Stripe.js missing"))));
    s.addEventListener("error", () => reject(new Error("Stripe.js failed to load")));
    if (!existing) document.head.appendChild(s);
  });
}

/**
 * Stripe's embedded payment form for one work, mounted inside the Acquire panel.
 * After a successful payment Stripe sends the buyer to the work page with ?paid=1 (return_url).
 */
export function StripePaymentForm({ slug, onFail }: { slug: string; onFail: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let form: FormEl | undefined;
    let cancelled = false;
    (async () => {
      try {
        if (!STRIPE_PUBLISHABLE_KEY) throw new Error("No publishable key");
        const Stripe = await loadStripeJs();
        // English like the rest of the site (otherwise Stripe follows the browser language).
        const stripe = Stripe(STRIPE_PUBLISHABLE_KEY, { locale: "en" });
        const clientSecret = startCheckout({ data: { slug, origin: window.location.origin } }).then((r) => {
          if (!r.ok) throw new Error(r.error);
          return r.clientSecret;
        });
        const checkout = stripe.initCheckoutFormSdk({ clientSecret, appearance });
        await clientSecret;
        if (cancelled || !box.current) return;
        // Apple Pay / Google Pay as buttons at the top of the form, before the card fields.
        form = checkout.createForm({ layout: "expanded", expressCheckout: { paymentMethods: { applePay: "always", googlePay: "always" } } });
        form.mount(box.current);
        setLoading(false);
        const res = await checkout.loadActions();
        if (res.type === "success" && "actions" in res) {
          const { actions } = res;
          form.on("confirm", async (event) => {
            try { await actions.confirm({ formConfirmEvent: event }); }
            catch (error) { console.error("Payment confirmation error:", error); }
          });
        }
      } catch (e) {
        console.error("Stripe payment form failed", e);
        if (!cancelled) onFail();
      }
    })();
    return () => { cancelled = true; try { form?.unmount?.(); form?.destroy?.(); } catch { /* already gone */ } };
  }, [slug, onFail]);

  return (
    <div>
      {loading && <p className="ui-control py-6 text-center opacity-60">Loading secure payment…</p>}
      <div ref={box} id="checkout-form" />
    </div>
  );
}
