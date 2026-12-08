import { buildEshopLlmsTxt } from "@/lib/llmsEshop";

// Built only from data in the code, so prerender it at build time instead of
// running a function (and paying origin transfer) on every bot request.
export const dynamic = "force-static";

export async function GET() {
  return new Response(buildEshopLlmsTxt("sk"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
