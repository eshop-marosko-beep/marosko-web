import type { Metadata } from "next";
import { getPathname } from "@/navigation";
import { routing } from "@/routing";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://marosko-web.vercel.app";
export const DEFAULT_OG_IMAGE = "/gallery/frezovaci-kotuc-detail-rezbarska-praca-og.jpg";

/** Maps internal locale/URL-prefix codes to valid ISO 639-1 hreflang values.
 * "cz" is the URL prefix for Czech (kept for the existing /cz URLs), but
 * "cz" is an ISO 3166-1 country code, not a language code — the correct
 * hreflang for Czech is "cs". Locales not listed here map to themselves. */
const HREFLANG_OVERRIDES: Record<string, string> = { cz: "cs" };
export function toHreflang(locale: string): string {
  return HREFLANG_OVERRIDES[locale] ?? locale;
}

/** hreflang → absolute URL for every locale version of `href`, plus
 * x-default (the default locale). Shared by page metadata and sitemaps. */
export function alternateLanguageUrls(href: string, locales?: readonly string[]): Record<string, string> {
  const included = routing.locales.filter((l) => !locales || locales.includes(l));
  const languages = Object.fromEntries(
    included.map((l) => [toHreflang(l), `${SITE_URL}${getPathname({ locale: l, href })}`])
  );
  if (included.includes(routing.defaultLocale)) {
    languages["x-default"] = `${SITE_URL}${getPathname({ locale: routing.defaultLocale, href })}`;
  }
  return languages;
}

/** Resolves a possibly-relative image path to an absolute URL. Leaves
 * already-absolute URLs (e.g. images hosted on eshop.marosko.sk) untouched. */
export function toAbsoluteImageUrl(src: string): string {
  return /^https?:\/\//.test(src) ? src : `${SITE_URL}${src}`;
}

/** Shortens a long display-purposed text into a search-engine-safe meta
 * description, cutting at the last sentence boundary within range, or
 * else the last word boundary. Leaves short text untouched. */
export function excerptForMetaDescription(text: string, maxLength = 160): string {
  if (text.length <= maxLength) return text;
  const truncated = text.slice(0, maxLength);
  const lastSentenceEnd = Math.max(
    truncated.lastIndexOf(". "),
    truncated.lastIndexOf("! "),
    truncated.lastIndexOf("? ")
  );
  if (lastSentenceEnd > maxLength * 0.5) {
    return truncated.slice(0, lastSentenceEnd + 1).trim();
  }
  const lastSpace = truncated.lastIndexOf(" ");
  const cut = lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated;
  return cut.trim() + "…";
}

/**
 * Search engines cut titles at roughly 60–65 characters. When a title is too
 * long, drop the trailing " | Marosko" or " – <section>" suffix rather than
 * let the product name itself be truncated.
 */
export function fitTitle(raw: string, max = 65): string {
  let title = raw.replace(/\s+/g, " ").trim();
  for (const sep of [" | ", " – "]) {
    const i = title.lastIndexOf(sep);
    if (title.length > max && i > 0) title = title.slice(0, i);
  }
  return title;
}

export function buildMetadata({
  locale,
  path,
  title,
  description,
  image = DEFAULT_OG_IMAGE,
  canonicalPath,
  canonicalUrl,
  alternateLocales,
}: {
  locale: string;
  path: string;
  /** When the same content lives at several paths, the one search engines should index. */
  canonicalPath?: string;
  /** Absolute canonical on another domain (e.g. the e-shop product page). It
   * replaces the self-canonical, and hreflang alternates are left out: they
   * would point search engines at pages that are themselves not canonical. */
  canonicalUrl?: string;
  /** Only these locale versions exist as pages of their own (hreflang). */
  alternateLocales?: readonly string[];
  title: string;
  description: string;
  image?: string;
}): Metadata {
  const href = (canonicalPath ?? path) === "" ? "/" : (canonicalPath ?? path);
  title = fitTitle(title);
  const url = `${SITE_URL}${getPathname({ locale, href })}`;
  const languages = alternateLanguageUrls(href, alternateLocales);
  const ogImage = toAbsoluteImageUrl(image);

  return {
    title,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: canonicalUrl ? { canonical: canonicalUrl } : { canonical: url, languages },
    openGraph: {
      title,
      description,
      url,
      siteName: "Marosko",
      locale,
      type: "website",
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
