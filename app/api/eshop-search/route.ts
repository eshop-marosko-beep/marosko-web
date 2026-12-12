import { searchEshopProducts } from "@/lib/eshopSearch";
import type { EshopLlmsLocale } from "@/lib/llmsEshop";

// Product search for the "search_products" WebMCP tool on eshop.marosko.sk
// (public/eshop/webmcp.js). Called cross-origin from the shop, hence CORS.
const CORS = { "Access-Control-Allow-Origin": "*" };
const LOCALES: EshopLlmsLocale[] = ["sk", "cz", "ro"];

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = (params.get("q") ?? "").trim().slice(0, 200);
  const lang = params.get("lang") as EshopLlmsLocale;
  const locale = LOCALES.includes(lang) ? lang : "sk";
  const limit = Number(params.get("limit") ?? 10) || 10;
  const inStockOnly = params.get("inStock") === "1";

  if (!query) {
    return Response.json({ error: "Missing q" }, { status: 400, headers: CORS });
  }

  const found = await searchEshopProducts(locale, query, { limit, inStockOnly });
  if (!found) {
    return Response.json({ error: "Product feed unavailable" }, { status: 503, headers: CORS });
  }

  return Response.json(
    {
      query,
      language: locale,
      totalMatches: found.total,
      feedUpdated: found.feedDate,
      searchPage: `https://eshop.marosko.sk${locale === "sk" ? "" : `/${locale}`}/e/search?word=${encodeURIComponent(query)}`,
      results: found.results,
    },
    {
      // The same search is answered from Vercel's edge for an hour.
      headers: { ...CORS, "Cache-Control": "public, max-age=300, s-maxage=3600" },
    }
  );
}
