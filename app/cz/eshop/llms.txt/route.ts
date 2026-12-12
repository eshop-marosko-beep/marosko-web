import { buildEshopLlmsTxt } from "@/lib/llmsEshop";
import { fetchEshopFeed } from "@/lib/eshopFeed";

// Product count and brands come from the shop's product feed, so rebuild
// daily (served from the cache in between, not run on every bot request).
export const revalidate = 86400;

export async function GET() {
  return new Response(buildEshopLlmsTxt("cz", await fetchEshopFeed("cz")), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
