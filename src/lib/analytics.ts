/**
 * Google Analytics 4, with the events from the Artist Brand Bible:
 * artwork_view, series_view, inquire_click, generate_lead, collector_signup, begin_checkout, purchase.
 * GA loads only after the visitor accepts (EU consent). Measurement id: G-SVR9CH6TZV.
 * Never pass names, emails or message text: only work and series ids, prices and transaction ids.
 */

// GA4 property "Iana Levman — Art (art.ianalevman.com)". The id is public; VITE_GA_MEASUREMENT_ID overrides it.
export const GA_ID = (import.meta.env["VITE_GA_MEASUREMENT_ID"] as string | undefined) || "G-SVR9CH6TZV";
const CONSENT_KEY = "analytics-consent";
/**
 * The artist's own devices: opening any page with ?notrack once switches analytics off for good on that
 * browser (no banner, nothing sent); ?track switches it back on.
 */
const OPTOUT_KEY = "analytics-optout";

function optedOut(): boolean {
  try { return localStorage.getItem(OPTOUT_KEY) === "1"; } catch { return false; }
}

type Gtag = (...args: unknown[]) => void;
declare global { interface Window { dataLayer?: unknown[]; gtag?: Gtag } }

export type Consent = "granted" | "denied" | null;

export function getConsent(): Consent {
  if (optedOut()) return "denied";
  try { const v = localStorage.getItem(CONSENT_KEY); return v === "granted" || v === "denied" ? v : null; } catch { return null; }
}

let loaded = false;
const queue: [string, Record<string, unknown>][] = [];

function load() {
  if (loaded || !GA_ID || typeof window === "undefined" || optedOut()) return;
  loaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer!.push(arguments); } as Gtag;
  window.gtag("js", new Date());
  // GA sends the page view for the page it loads on (that switch is locked on in the property);
  // AnalyticsConsent sends the later route changes, which GA's history tracking cannot see.
  window.gtag("config", GA_ID);
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
  // Page views waiting for consent are dropped: GA has just counted the current page itself.
  for (const [name, params] of queue.splice(0)) if (name !== "page_view") window.gtag("event", name, params);
}

export function setConsent(c: "granted" | "denied") {
  try { localStorage.setItem(CONSENT_KEY, c); } catch { /* private mode: ask again next time */ }
  if (c === "granted") load(); else queue.length = 0;
}

/** Call once on start: loads GA if the visitor accepted on an earlier visit. */
export function initAnalytics() {
  try {
    const q = new URLSearchParams(window.location.search);
    if (q.has("notrack")) localStorage.setItem(OPTOUT_KEY, "1");
    if (q.has("track")) localStorage.removeItem(OPTOUT_KEY);
  } catch { /* storage unavailable */ }
  if (getConsent() === "granted") load();
}

/** Send an event (kept until consent is given during this visit, dropped if declined). */
export function track(name: string, params: Record<string, unknown> = {}) {
  if (!GA_ID || typeof window === "undefined") return;
  const consent = getConsent();
  if (consent === "denied") return;
  if (consent === "granted" && loaded && window.gtag) window.gtag("event", name, params);
  else queue.push([name, params]);
}

export function trackPageView(path: string) {
  track("page_view", { page_path: path, page_location: window.location.href, page_title: document.title });
}

/** purchase fires once per Stripe session, even if the thank-you page is reloaded. */
export function trackPurchaseOnce(transactionId: string, params: Record<string, unknown>) {
  const key = `purchase-sent:${transactionId}`;
  try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, "1"); } catch { /* fine */ }
  track("purchase", { transaction_id: transactionId, ...params });
}
