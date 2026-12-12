import { buildEshopArdManifest } from "@/lib/ardEshop";
import { fetchEshopFeed } from "@/lib/eshopFeed";

// ARD manifest for eshop.marosko.sk (its /.well-known/ard.json redirects
// here). Product counts and update times come from the product feeds, so
// rebuild daily and serve from the cache in between. CORS is open because
// PageSpeed Insights reads the manifest with fetch() from the shop's page.
export const revalidate = 86400;

export async function GET() {
  const [sk, cz, ro] = await Promise.all([fetchEshopFeed("sk"), fetchEshopFeed("cz"), fetchEshopFeed("ro")]);
  return new Response(JSON.stringify(buildEshopArdManifest({ sk, cz, ro }), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
