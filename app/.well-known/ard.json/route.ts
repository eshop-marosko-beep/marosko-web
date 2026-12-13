import { buildSiteArdManifest } from "@/lib/ardSite";

// ARD manifest of www.marosko.sk (Agentic Resource Discovery). Built from code
// only. CORS is open because PageSpeed Insights reads it with fetch().
export const dynamic = "force-static";

export async function GET() {
  return new Response(JSON.stringify(buildSiteArdManifest(), null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
