import type { EshopLlmsLocale } from "@/lib/llmsEshop";

/** The shop's product feed for AI agents (one per shop language), generated
 * on the rezbarskenaradie.sk server from BiznisWeb. The eshop llms.txt files
 * read it so their product counts, brands and product lists follow the shop
 * without anyone editing this code. */
export const ESHOP_FEED_URL: Record<EshopLlmsLocale, string> = {
  sk: "https://www.rezbarskenaradie.sk/marosko/agent-feed.json",
  cz: "https://www.rezbarskenaradie.sk/marosko/cz/agent-feed.json",
  ro: "https://www.rezbarskenaradie.sk/marosko/ro/agent-feed.json",
};

/** How often the llms.txt routes are rebuilt from the feed (seconds). */
export const ESHOP_FEED_REVALIDATE = 86400;

export type FeedProduct = {
  id: string;
  title: string;
  description?: string;
  link: string;
  brand?: string | null;
  price?: { value: string; currency: string };
  sale_price?: { value: string; currency: string };
  availability?: string;
  delivery_time?: string;
};

export type EshopFeed = {
  generatedAt: string;
  products: FeedProduct[];
};

/** Returns null when the feed cannot be read, so callers fall back to the
 * data in the code instead of serving an error to crawlers. */
export async function fetchEshopFeed(locale: EshopLlmsLocale): Promise<EshopFeed | null> {
  try {
    // The feed is ~2 MB, at the fetch cache's item limit, so Next may skip
    // caching it (with a warning); the route's own revalidate caches the
    // finished text either way.
    const response = await fetch(ESHOP_FEED_URL[locale], {
      next: { revalidate: ESHOP_FEED_REVALIDATE },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { generated_at?: string; products?: FeedProduct[] };
    if (!Array.isArray(data.products) || data.products.length === 0) return null;
    const products = data.products.filter((product) => product && product.title && product.link);
    return { generatedAt: data.generated_at ?? "", products };
  } catch {
    return null;
  }
}
