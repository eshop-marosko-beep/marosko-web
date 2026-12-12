import { buildEshopLlmsFullTxt } from "@/lib/llmsEshop";
import { fetchEshopFeed } from "@/lib/eshopFeed";

// Every product from the shop's product feed; rebuilt daily and served from
// the cache in between.
export const revalidate = 86400;

export async function GET() {
  return new Response(buildEshopLlmsFullTxt("ro", await fetchEshopFeed("ro")), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
