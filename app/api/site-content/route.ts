import { SITE_LOCALES, getSiteIndex, type SiteLocale } from "@/lib/siteSearch";

// Every page, guide, video, download and rental tool of www.marosko.sk in one
// language, for AI agents (listed in /.well-known/ard.json).
const CORS = { "Access-Control-Allow-Origin": "*" };

export async function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get("lang") as SiteLocale;
  const locale = SITE_LOCALES.includes(lang) ? lang : "sk";
  const entries = await getSiteIndex(locale);
  return Response.json(
    { site: "https://www.marosko.sk", language: locale, count: entries.length, entries },
    { headers: { ...CORS, "Cache-Control": "public, max-age=3600, s-maxage=86400" } }
  );
}
