import createMiddleware from "next-intl/middleware";
import { routing } from "./routing";

// Kept as middleware.ts (Edge runtime) instead of Next 16's proxy.ts on
// purpose: proxy.ts always runs on the Node.js runtime, which the
// Cloudflare OpenNext adapter does not support yet.
export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
