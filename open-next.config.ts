// OpenNext config for running marosko-web on Cloudflare Workers.
//
// Prerendered pages are served from Workers static assets (the build copies
// them into .open-next/assets). This needs no KV writes on deploy - the free
// plan allows only 1 000 KV writes a day and the site has ~1 300 pages - and
// serving a cached page from assets costs almost no Worker CPU time.
// Trade-off: the cache is read-only, so ISR pages refresh on the next deploy.
// After switching to Workers Paid this can go back to kvIncrementalCache +
// kvNextTagCache (see git history).
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";
import memoryQueue from "@opennextjs/cloudflare/overrides/queue/memory-queue";

export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  queue: memoryQueue,
  enableCacheInterception: true,
});
