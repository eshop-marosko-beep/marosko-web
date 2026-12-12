import { SITE_URL } from "@/lib/seo";
import { ESHOP_FEED_URL, type EshopFeed } from "@/lib/eshopFeed";
import type { EshopLlmsLocale } from "@/lib/llmsEshop";

/** Agentic Resource Discovery (ARD v0.91) manifest for eshop.marosko.sk.
 *
 * BiznisWeb cannot serve /.well-known/ard.json, so the shop redirects that
 * path here (/eshop/ard.json). Entries follow the ARD entry schema as checked
 * by Lighthouse's ard-schema audit: a urn:air:<publisher>:<name> identifier,
 * displayName, a media type, exactly one of url/data, and 2-5
 * representativeQueries. Only application/* media types are used: text/markdown
 * (llms.txt) is not a standard ARD discovery type and would be flagged, and
 * agents find llms.txt at its conventional path anyway. */

const PUBLISHER = "eshop.marosko.sk";
const ESHOP = "https://eshop.marosko.sk";

type ArdEntry = {
  identifier: string;
  displayName: string;
  type: string;
  url: string;
  description: string;
  representativeQueries: string[];
  tags: string[];
  updatedAt?: string;
  metadata?: Record<string, string | number | boolean | null>;
};

const feedEntryText: Record<
  EshopLlmsLocale,
  { displayName: string; description: string; queries: string[]; currency: string; shop: string }
> = {
  sk: {
    displayName: "Produktový feed eshop.marosko.sk (SK, EUR)",
    description:
      "Všetky aktívne produkty slovenského e-shopu s rezbárskym a sochárskym náradím (Saburrtooth, Arbortech, MANPA, rezbárske dláta, brúsne výseky) s cenou v EUR s DPH, dostupnosťou, EAN, obrázkami a odkazom na produkt.",
    queries: [
      "Kde kúpim rašple Saburrtooth do uhlovej brúsky na Slovensku?",
      "Aké rezbárske náradie do uhlovej brúsky je skladom a koľko stojí?",
      "Kotúč Arbortech alebo MANPA na tvarovanie dreva – cena a dostupnosť",
      "Rezbárske dláta a frézy do priamej brúsky v e-shope so slovenskou podporou",
    ],
    currency: "EUR",
    shop: `${ESHOP}/`,
  },
  cz: {
    displayName: "Produktový feed eshop.marosko.sk/cz (CZ, Kč)",
    description:
      "Všechny produkty české verze e-shopu s řezbářským a sochařským nářadím (Saburrtooth, Arbortech, MANPA, řezbářská dláta, brusné výseky) s cenou v Kč vč. DPH, dostupností, EAN a odkazem na produkt.",
    queries: [
      "Kde koupit rašple Saburrtooth do úhlové brusky v Česku?",
      "Řezbářské nářadí do úhlové brusky – cena v Kč a dostupnost",
      "Kotouč Arbortech nebo MANPA na tvarování dřeva s doručením do ČR",
    ],
    currency: "CZK",
    shop: `${ESHOP}/cz`,
  },
  ro: {
    displayName: "Feed de produse eshop.marosko.sk/ro (RO, RON)",
    description:
      "Toate produsele versiunii române a magazinului de unelte pentru sculptură în lemn (Saburrtooth, Arbortech, MANPA, dălți, smirghel pe comandă) cu preț în RON cu TVA, disponibilitate, EAN și link către produs.",
    queries: [
      "De unde cumpăr freze Saburrtooth pentru polizor unghiular în România?",
      "Unelte pentru sculptură în lemn pentru polizor unghiular – preț în RON",
      "Disc Arbortech sau MANPA pentru modelarea lemnului cu livrare în România",
    ],
    currency: "RON",
    shop: `${ESHOP}/ro`,
  },
};

/** The feed's generated_at ("2026-12-09T06:46:04+01:00") as an RFC 3339 UTC time. */
function toUtc(timestamp: string | undefined): string | undefined {
  if (!timestamp) return undefined;
  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

export function buildEshopArdManifest(feeds: Record<EshopLlmsLocale, EshopFeed | null>) {
  const locales: EshopLlmsLocale[] = ["sk", "cz", "ro"];
  const feedEntries: ArdEntry[] = locales.map((locale) => {
    const text = feedEntryText[locale];
    const feed = feeds[locale];
    const entry: ArdEntry = {
      identifier: `urn:air:${PUBLISHER}:product-feed-${locale}`,
      displayName: text.displayName,
      type: "application/json",
      url: ESHOP_FEED_URL[locale],
      description: text.description,
      representativeQueries: text.queries,
      tags: ["product-feed", "woodcarving-tools", "e-shop", locale],
      metadata: { language: locale, currency: text.currency, shop: text.shop },
    };
    const updatedAt = toUtc(feed?.generatedAt);
    if (updatedAt) entry.updatedAt = updatedAt;
    if (feed) entry.metadata!.productCount = feed.products.length;
    return entry;
  });

  const sitemap: ArdEntry = {
    identifier: `urn:air:${PUBLISHER}:sitemap`,
    displayName: "Mapa stránok eshop.marosko.sk",
    type: "application/xml",
    url: `${ESHOP}/sitemap.xml`,
    description:
      "XML mapa všetkých stránok e-shopu: produkty, kategórie, značky a informačné stránky v slovenskej, českej a rumunskej verzii.",
    representativeQueries: [
      "Zoznam všetkých produktových stránok eshop.marosko.sk",
      "Kategórie rezbárskeho náradia na eshop.marosko.sk",
    ],
    tags: ["sitemap", "e-shop"],
  };

  return {
    // Top-level members other than `entries` are ignored by ARD; these just
    // describe the publisher for people reading the file.
    name: "eshop.marosko.sk – rezbárske a sochárske náradie",
    publisher: { name: "Marián s.r.o.", url: `${ESHOP}/`, email: "eshop.marosko@gmail.com" },
    llmsTxt: `${SITE_URL}/eshop/llms.txt`,
    entries: [...feedEntries, sitemap],
  };
}
