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

/** One slug per succeeded Stripe payment (a print sold twice appears twice). Cached for a minute per server instance. */
export async function soldSlugsFromStripe(fresh = false): Promise<string[]> {
  const key = secretKey();
  if (!key) return [];
  if (!fresh && cache && Date.now() - cache.at < 60_000) return cache.slugs;
  const slugs: string[] = [];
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
      if (slug) slugs.push(slug);
    }
    if (!json.has_more || !json.next_page) break;
    page = json.next_page;
  }
  cache = { at: Date.now(), slugs };
  return cache.slugs;
}

export const getSoldSlugs = createServerFn({ method: "GET" }).handler(async () => {
  try { return { slugs: await soldSlugsFromStripe() }; } catch { return { slugs: [] as string[] }; }
});

/** Copies sold per slug. */
export type Sold = Map<string, number>;

export function countSold(slugs: string[]): Sold {
  const m: Sold = new Map();
  for (const s of slugs) m.set(s, (m.get(s) ?? 0) + 1);
  return m;
}

/** Copies sold per slug, for the browser; refreshed every minute and on focus. */
export function useSold(): Sold {
  const { data } = useQuery({
    queryKey: ["sold-slugs"],
    queryFn: () => getSoldSlugs(),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });
  return countSold(data?.slugs ?? []);
}

/** Copies still available: an original is one of a kind, a print has its `stock`. */
export const remaining = (w: Work, sold: Sold) => Math.max(0, (w.stock ?? 1) - (sold.get(w.slug) ?? 0));

/** A work can be bought only if it is marked available and copies are left after Stripe payments. */
export const isForSale = (w: Work, sold: Sold) => w.available && !w.onRequest && remaining(w, sold) > 0;
export const isSold = (w: Work, sold: Sold) => !w.onRequest && (!w.available || remaining(w, sold) === 0);

/** Available works first, sold ones at the end; order otherwise unchanged. */
export const soldLast = (list: Work[], sold: Sold) =>
  [...list.filter((w) => !isSold(w, sold)), ...list.filter((w) => isSold(w, sold))];
