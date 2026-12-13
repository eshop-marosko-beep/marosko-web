import { SITE_URL } from "@/lib/seo";
import { getPathname } from "@/navigation";
import { normalize, stem } from "@/lib/eshopSearch";
import { kategorieArticles } from "@/lib/kategorieArticles";
import { blogPosts } from "@/lib/blogData";
import { galleryCategories } from "@/lib/galleryData";
import { pdfGuides } from "@/lib/pdfGuides";
import { getGuideArticleCards, getGuideVideos, localized } from "@/lib/guidesCatalog";
import { getCatalog } from "@/lib/rental/catalog";
import skMessages from "@/messages/sk.json";
import czMessages from "@/messages/cz.json";
import enMessages from "@/messages/en.json";
import roMessages from "@/messages/ro.json";

/** Search over the content of www.marosko.sk itself (pages, category guides,
 * articles, videos, gallery, PDF downloads, rental tools), for the
 * "search_site" WebMCP tool (public/webmcp.js) and /api/site-search. Product
 * search stays with the e-shop (lib/eshopSearch.ts). */

export const SITE_LOCALES = ["sk", "cz", "en", "ro"] as const;
export type SiteLocale = (typeof SITE_LOCALES)[number];

export const SITE_ENTRY_TYPES = ["page", "category", "article", "blog", "video", "gallery", "pdf", "rental"] as const;
export type SiteEntryType = (typeof SITE_ENTRY_TYPES)[number];

export type SiteEntry = {
  type: SiteEntryType;
  title: string;
  url: string;
  description: string;
  /** Rental tools: base prices in € with VAT (regular customers). */
  prices?: { day: number; weekend: number; week: number; deposit: number };
};

const messagesByLocale = { sk: skMessages, cz: czMessages, en: enMessages, ro: roMessages };

type Text = { title?: string; description?: string; short?: string } | undefined;

/** Pages of the main navigation, with the meta.<key> texts of each. */
const PAGES: { meta: string; path: string }[] = [
  { meta: "home", path: "/" },
  { meta: "categories", path: "/kategorie" },
  { meta: "promotions", path: "/akcie" },
  { meta: "brands", path: "/znacky" },
  { meta: "gallery", path: "/galeria" },
  { meta: "videos", path: "/navody" },
  { meta: "rental", path: "/pozicovna" },
  { meta: "blog", path: "/blog" },
  { meta: "shops", path: "/sluzby" },
  { meta: "about", path: "/o-nas" },
  { meta: "contact", path: "/kontakt" },
  { meta: "gdpr", path: "/gdpr" },
];

/** "Kontakt – Marián s.r.o. | Marosko" → "Kontakt – Marián s.r.o." */
function cleanTitle(title: string): string {
  return title.replace(/\s*\|\s*Marosko\s*$/i, "").trim();
}

function pick(source: unknown, ...path: string[]): Text {
  let value: unknown = source;
  for (const key of path) value = (value as Record<string, unknown> | undefined)?.[key];
  return value && typeof value === "object" ? (value as Text) : undefined;
}

function url(locale: SiteLocale, path: string): string {
  return `${SITE_URL}${getPathname({ locale, href: path })}`;
}

function clip(text: string, max = 300): string {
  const flat = text.replace(/\s+/g, " ").trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
}

async function buildIndex(locale: SiteLocale): Promise<SiteEntry[]> {
  const m = messagesByLocale[locale];
  const entries: SiteEntry[] = [];
  const add = (type: SiteEntryType, title: string | undefined, link: string, description = "", extra: Partial<SiteEntry> = {}) => {
    if (title) entries.push({ type, title: cleanTitle(title), url: link, description: clip(description), ...extra });
  };

  for (const { meta, path } of PAGES) {
    const text = pick(m.meta, meta);
    add("page", text?.title, url(locale, path), text?.description);
  }

  for (const article of kategorieArticles) {
    const text = pick(m.meta, "kategorieDetail", article.translationKey);
    add("category", text?.title, url(locale, `/kategorie/${article.slug}`), text?.description);
    for (const sub of article.subcategories) {
      if (!sub.slug) continue;
      const subText = pick(m.meta, "kategorieSubcategoryDetail", article.translationKey, sub.translationKey);
      add("category", subText?.title, url(locale, `/kategorie/${article.slug}/${sub.slug}`), subText?.description);
    }
  }

  for (const post of blogPosts) {
    const text = post.translationKey ? pick(m.blog, "posts", post.translationKey) : undefined;
    add("blog", text?.title ?? post.title, url(locale, `/blog/${post.slug}`), text?.description);
  }

  for (const category of galleryCategories) {
    const text = pick(m.gallery, category.translationKey);
    add("gallery", text?.title, url(locale, `/galeria/${category.slug}`), text?.short ?? text?.description);
  }

  for (const guide of pdfGuides) {
    const text = pick(m.videos, "pdfGuides", "items", guide.translationKey);
    const file = guide.fileUrlByLocale?.[locale] ?? guide.fileUrl;
    add("pdf", text?.title, /^https?:/.test(file) ? file : `${SITE_URL}${file}`, text?.description);
  }

  // Admin-edited content (database): the site search still works without it.
  const [articles, videos, tools] = await Promise.all([
    getGuideArticleCards().catch(() => []),
    getGuideVideos().catch(() => []),
    getCatalog().catch(() => []),
  ]);

  for (const article of articles) {
    add("article", localized(article.titles, locale), url(locale, `/navody/clanky/${article.slug}`), localized(article.descriptions, locale));
  }
  for (const video of videos) {
    if (!video.active) continue;
    add("video", localized(video.titles, locale), url(locale, `/navody/${video.slug}`), localized(video.descriptions, locale));
  }
  for (const tool of tools) {
    if (!tool.active) continue;
    add("rental", localized(tool.names, locale), url(locale, `/pozicovna/${tool.slug}`), localized(tool.descriptions, locale), {
      prices: { ...tool.prices, deposit: tool.deposit },
    });
  }

  return entries;
}

const MEMORY_TTL_MS = 60 * 60 * 1000;
const memory = new Map<SiteLocale, { at: number; entries: SiteEntry[] }>();

export async function getSiteIndex(locale: SiteLocale): Promise<SiteEntry[]> {
  const cached = memory.get(locale);
  if (cached && Date.now() - cached.at < MEMORY_TTL_MS) return cached.entries;
  const entries = await buildIndex(locale);
  memory.set(locale, { at: Date.now(), entries });
  return entries;
}

export async function searchSite(
  locale: SiteLocale,
  query: string,
  { limit = 10, type }: { limit?: number; type?: SiteEntryType } = {}
): Promise<{ results: SiteEntry[]; total: number }> {
  const words = normalize(query).split(" ").filter((word) => word.length > 1);
  const terms = words.map(stem);
  if (terms.length === 0) return { results: [], total: 0 };

  const scored: { entry: SiteEntry; score: number }[] = [];
  for (const entry of await getSiteIndex(locale)) {
    if (type && entry.type !== type) continue;
    const title = normalize(entry.title);
    const description = normalize(entry.description);
    let score = 0;
    let matched = 0;
    for (const term of terms) {
      if (title.includes(term)) score += 10;
      else if (description.includes(term)) score += 3;
      else continue;
      matched += 1;
    }
    // Every word must match, except that one of 3+ words may miss.
    if (matched < terms.length - (terms.length >= 3 ? 1 : 0)) continue;
    if (title.includes(words.join(" "))) score += 15;
    scored.push({ entry, score });
  }

  scored.sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title));
  const capped = Math.min(Math.max(1, Math.floor(limit)), 20);
  return { results: scored.slice(0, capped).map(({ entry }) => entry), total: scored.length };
}
