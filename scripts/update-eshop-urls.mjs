// Regenerates lib/eshopProductUrls.ts: for every product linked from the
// gallery (lib/galleryData.ts), reads the live e-shop product page in SK, CZ
// and RO and stores its own <link rel="canonical">. Run after products are
// renamed, added to or removed from the gallery:
//
//   node scripts/update-eshop-urls.mjs
//
// Products that no longer exist in the shop are reported and left out, so
// their gallery page keeps a self-canonical (remove them from the gallery).
import { readFileSync, writeFileSync } from "node:fs";

const SHOP = "https://eshop.marosko.sk";
const LANGS = { sk: "", cz: "/cz", ro: "/ro" };

const gallery = readFileSync(new URL("../lib/galleryData.ts", import.meta.url), "utf8");
const ids = [...new Set([...gallery.matchAll(/eshop\.marosko\.sk\/p\/(\d+)\//g)].map((m) => m[1]))].sort(
  (a, b) => Number(a) - Number(b)
);

async function canonicalOf(id, prefix) {
  const res = await fetch(`${SHOP}${prefix}/p/${id}/x`, { redirect: "follow" });
  if (!res.ok) return undefined;
  const html = await res.text();
  const url = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  return url && url.includes(`/p/${id}/`) ? url : undefined;
}

async function urlsOf(id) {
  const found = await Promise.all(
    Object.entries(LANGS).map(async ([lang, prefix]) => [lang, await canonicalOf(id, prefix)])
  );
  return Object.fromEntries(found.filter(([, url]) => url));
}

// A few products at a time, to stay gentle on the shop.
const results = [];
for (let i = 0; i < ids.length; i += 8) {
  const batch = ids.slice(i, i + 8);
  results.push(...(await Promise.all(batch.map(async (id) => [id, await urlsOf(id)]))));
}
const entries = results.filter(([, urls]) => urls.sk);
const missing = results.filter(([, urls]) => !urls.sk).map(([id]) => id);

const body = entries
  .map(([id, urls]) => {
    const lines = Object.entries(urls).map(([lang, url]) => `    ${lang}: "${url}",`);
    return `  "${id}": {\n${lines.join("\n")}\n  },`;
  })
  .join("\n");

const header = readFileSync(new URL("../lib/eshopProductUrls.ts", import.meta.url), "utf8").split("export const")[0];
writeFileSync(
  new URL("../lib/eshopProductUrls.ts", import.meta.url),
  `${header}export const eshopProductUrls: Record<string, { sk: string; cz?: string; ro?: string }> = {\n${body}\n};\n`
);

console.log(`${entries.length} products written.`);
if (missing.length) console.log(`Not found in the shop (remove from the gallery): ${missing.join(", ")}`);
