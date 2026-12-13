import { SITE_ENTRY_TYPES, SITE_LOCALES, searchSite, type SiteEntryType, type SiteLocale } from "@/lib/siteSearch";

// Search over www.marosko.sk's own content, for the "search_site" WebMCP tool
// (public/webmcp.js) and other AI agents. Read-only, so CORS is open.
const CORS = { "Access-Control-Allow-Origin": "*" };

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = (params.get("q") ?? "").trim().slice(0, 200);
  const lang = params.get("lang") as SiteLocale;
  const locale = SITE_LOCALES.includes(lang) ? lang : "sk";
  const typeParam = params.get("type") as SiteEntryType;
  const type = SITE_ENTRY_TYPES.includes(typeParam) ? typeParam : undefined;
  const limit = Number(params.get("limit") ?? 10) || 10;

  if (!query) {
    return Response.json({ error: "Missing q" }, { status: 400, headers: CORS });
  }

  const found = await searchSite(locale, query, { limit, type });
  return Response.json(
    { query, language: locale, type: type ?? null, totalMatches: found.total, results: found.results },
    { headers: { ...CORS, "Cache-Control": "public, max-age=300, s-maxage=3600" } }
  );
}
