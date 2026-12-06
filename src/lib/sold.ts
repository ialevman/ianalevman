import { createServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import type { Work } from "@/data/works";

/**
 * Works sold through Stripe, read live from Stripe itself (no database needed):
 * every successful payment carries the work's slug in its metadata.
 * Test-mode payments count while a test key is set; they disappear when the live key goes in.
 * Marking a work `available: false` in works.ts still works for sales made outside Stripe.
 */

const STRIPE_VERSION = "2026-03-25.dahlia";
let cache: { at: number; slugs: string[] } | null = null;

function secretKey(): string | undefined {
  const env = (typeof process !== "undefined" ? process.env : {}) as Record<string, string | undefined>;
  return env["STRIPE_SECRET_KEY"] || undefined;
}

/** Slugs of works with a succeeded Stripe payment. Cached for a minute per server instance. */
export async function soldSlugsFromStripe(fresh = false): Promise<string[]> {
  const key = secretKey();
  if (!key) return [];
  if (!fresh && cache && Date.now() - cache.at < 60_000) return cache.slugs;
  const slugs = new Set<string>();
  let page: string | undefined;
  for (let i = 0; i < 10; i++) {
    const q = new URLSearchParams({ query: "status:'succeeded'", limit: "100" });
    if (page) q.set("page", page);
    const res = await fetch(`https://api.stripe.com/v1/payment_intents/search?${q}`, {
      headers: { Authorization: `Bearer ${key}`, "Stripe-Version": STRIPE_VERSION },
    });
    if (!res.ok) { console.error("Stripe sold lookup failed", res.status); break; }
    const json = (await res.json()) as { data: { metadata?: Record<string, string>; amount_refunded?: number; amount?: number }[]; has_more?: boolean; next_page?: string };
    for (const pi of json.data) {
      const slug = pi.metadata?.["slug"];
      if (slug) slugs.add(slug);
    }
    if (!json.has_more || !json.next_page) break;
    page = json.next_page;
  }
  cache = { at: Date.now(), slugs: [...slugs] };
  return cache.slugs;
}

export const getSoldSlugs = createServerFn({ method: "GET" }).handler(async () => {
  try { return { slugs: await soldSlugsFromStripe() }; } catch { return { slugs: [] as string[] }; }
});

/** Set of sold slugs for the browser; refreshed every minute and on focus. */
export function useSold(): Set<string> {
  const { data } = useQuery({
    queryKey: ["sold-slugs"],
    queryFn: () => getSoldSlugs(),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });
  return new Set(data?.slugs ?? []);
}

/** A work can be bought only if it is marked available and hasn't been paid for through Stripe. */
export const isForSale = (w: Work, sold: Set<string>) => w.available && !w.onRequest && !sold.has(w.slug);
export const isSold = (w: Work, sold: Set<string>) => !w.onRequest && (!w.available || sold.has(w.slug));

/** Available works first, sold ones at the end; order otherwise unchanged. */
export const soldLast = (list: Work[], sold: Set<string>) =>
  [...list.filter((w) => !isSold(w, sold)), ...list.filter((w) => isSold(w, sold))];
