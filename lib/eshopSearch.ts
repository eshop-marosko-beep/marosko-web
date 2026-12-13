import { fetchEshopFeed, type EshopFeed, type FeedProduct } from "@/lib/eshopFeed";
import type { EshopLlmsLocale } from "@/lib/llmsEshop";

/** Product search over the shop's product feed, for the WebMCP tool that
 * eshop.marosko.sk offers AI agents (public/eshop/webmcp.js). */

// The feed is ~2.5 MB, over Next's fetch-cache limit, so keep the parsed feed
// in memory for an hour; a warm function then answers without downloading it.
const MEMORY_TTL_MS = 60 * 60 * 1000;
const memory = new Map<EshopLlmsLocale, { at: number; feed: EshopFeed }>();

async function loadFeed(locale: EshopLlmsLocale): Promise<EshopFeed | null> {
  const cached = memory.get(locale);
  if (cached && Date.now() - cached.at < MEMORY_TTL_MS) return cached.feed;
  const feed = await fetchEshopFeed(locale);
  if (feed) memory.set(locale, { at: Date.now(), feed });
  return feed ?? cached?.feed ?? null;
}

/** Lower case, no diacritics, letters and digits only. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Slovak/Czech/Romanian words change their endings ("rašple", "rašpľou"),
 * so a query word matches on its first letters as well. */
export function stem(word: string): string {
  return word.length > 5 ? word.slice(0, Math.max(4, word.length - 2)) : word;
}

export type SearchResult = {
  title: string;
  url: string;
  price: string | null;
  availability: string;
  brand: string | null;
  image: string | null;
  description: string;
};

const AVAILABILITY: Record<EshopLlmsLocale, Record<string, string>> = {
  sk: { in_stock: "skladom", backorder: "na objednávku", preorder: "predobjednávka", out_of_stock: "momentálne nedostupné" },
  cz: { in_stock: "skladem", backorder: "na objednávku", preorder: "předobjednávka", out_of_stock: "momentálně nedostupné" },
  ro: { in_stock: "în stoc", backorder: "la comandă", preorder: "precomandă", out_of_stock: "momentan indisponibil" },
};

function formatPrice(price: FeedProduct["price"]): string | null {
  const value = Number(price?.value);
  if (!price || !Number.isFinite(value) || value <= 0) return null;
  return `${value.toFixed(2)} ${price.currency}`;
}

function toResult(product: FeedProduct, locale: EshopLlmsLocale): SearchResult {
  const description = (product.description ?? "").replace(/\s+/g, " ").trim();
  const stock = product.availability ? AVAILABILITY[locale][product.availability] ?? product.availability : "";
  return {
    title: product.title.trim(),
    url: product.link,
    price: formatPrice(product.sale_price) ?? formatPrice(product.price),
    availability: locale === "sk" && product.delivery_time ? product.delivery_time.trim() : stock,
    brand: product.brand?.trim() || null,
    image: (product as { image_link?: string }).image_link ?? null,
    description: description.length > 300 ? `${description.slice(0, 297)}…` : description,
  };
}

export async function searchEshopProducts(
  locale: EshopLlmsLocale,
  query: string,
  { limit = 10, inStockOnly = false }: { limit?: number; inStockOnly?: boolean } = {}
): Promise<{ results: SearchResult[]; total: number; feedDate: string } | null> {
  const feed = await loadFeed(locale);
  if (!feed) return null;

  const words = normalize(query).split(" ").filter((word) => word.length > 1);
  const terms = words.map(stem);
  if (terms.length === 0) return { results: [], total: 0, feedDate: feed.generatedAt };

  const scored: { product: FeedProduct; score: number }[] = [];
  for (const product of feed.products) {
    if (inStockOnly && product.availability !== "in_stock") continue;
    const title = normalize(product.title);
    const brand = normalize(product.brand ?? "");
    const rest = normalize(`${(product as { product_type?: string }).product_type ?? ""} ${product.description ?? ""}`);

    let score = 0;
    let matched = 0;
    for (const term of terms) {
      if (title.includes(term)) score += 10;
      else if (brand.includes(term)) score += 6;
      else if (rest.includes(term)) score += 2;
      else continue;
      matched += 1;
    }
    // Every word must match somewhere, except that one of 3+ words may miss.
    if (matched < terms.length - (terms.length >= 3 ? 1 : 0)) continue;
    if (title.includes(words.join(" "))) score += 15;
    if (product.availability === "in_stock") score += 1;
    scored.push({ product, score });
  }

  scored.sort((a, b) => b.score - a.score || a.product.title.localeCompare(b.product.title));
  const capped = Math.min(Math.max(1, Math.floor(limit)), 20);
  return {
    results: scored.slice(0, capped).map(({ product }) => toResult(product, locale)),
    total: scored.length,
    feedDate: feed.generatedAt,
  };
}
