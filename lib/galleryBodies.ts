import sk from "@/lib/galleryBodies.sk.json";
import { routing } from "@/routing";

/** Longer, site-specific texts for gallery product pages, keyed by the
 * eshop.marosko.sk product id. A gallery product page that has a text in a
 * language is a page of its own in that language (self-canonical, in the
 * sitemap); without one it stays canonical to the e-shop product.
 * Paragraphs are separated by a blank line. Add other languages as
 * galleryBodies.<locale>.json and list them here. */
const bodies: Record<string, Record<string, string>> = { sk };

function productId(productUrl?: string): string | undefined {
  return productUrl?.match(/\/p\/(\d+)\//)?.[1];
}

export function getGalleryBody(productUrl: string | undefined, locale: string): string | undefined {
  const id = productId(productUrl);
  return id ? bodies[locale]?.[id] : undefined;
}

/** Locales in which the gallery product page has its own text. */
export function galleryBodyLocales(productUrl: string | undefined): string[] {
  return routing.locales.filter((locale) => Boolean(getGalleryBody(productUrl, locale)));
}
