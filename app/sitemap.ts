import type { MetadataRoute } from "next";
import { SITE_URL, alternateLanguageUrls } from "@/lib/seo";
import { getPathname } from "@/navigation";
import { routing } from "@/routing";
import { pathLocales, sitemapPaths } from "@/lib/sitemap";
import { getActiveToolSlugs } from "@/lib/rental/catalog";
import { getCustomArticles } from "@/lib/guidesCatalog";

// Rental tools and guide articles are added in the admin panel. Their database
// reads are cached and expired by the admin API on every change, so the sitemap
// stays static and is rebuilt at most daily (hourly regeneration cost too many
// Vercel ISR writes/reads).
export const revalidate = 86400;

async function customArticlePaths(): Promise<string[]> {
  return (await getCustomArticles()).filter((a) => a.active).map((a) => `/navody/clanky/${a.slug}`);
}

async function rentalToolPaths(): Promise<string[]> {
  try {
    return (await getActiveToolSlugs()).map((slug) => `/pozicovna/${slug}`);
  } catch {
    // Without the rental database the rest of the sitemap still works.
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const extra = [...(await rentalToolPaths()), ...(await customArticlePaths())];

  return routing.locales.flatMap((locale) =>
    [...sitemapPaths(locale), ...extra].map((path) => ({
      url: `${SITE_URL}${getPathname({ locale, href: path })}`,
      lastModified: new Date(),
      alternates: { languages: alternateLanguageUrls(path, pathLocales(path)) },
    }))
  );
}
