import { SITE_URL } from "@/lib/seo";
import { COMPANY_EMAIL, COMPANY_NAME } from "@/lib/companyInfo";
import type { SiteLocale } from "@/lib/siteSearch";
import { pdfGuides } from "@/lib/pdfGuides";

/** Agentic Resource Discovery (ARD v0.91) manifest for www.marosko.sk, served
 * at /.well-known/ard.json. Only marosko.sk's own resources: the e-shop has
 * its own manifest (lib/ardEshop.ts, eshop.marosko.sk/.well-known/ard.json).
 * Same rules as there: urn:air:<publisher>:<name>, a media type, one url,
 * 2-5 representativeQueries, application/* types only. */

const PUBLISHER = "marosko.sk";

type ArdEntry = {
  identifier: string;
  displayName: string;
  type: string;
  url: string;
  description: string;
  representativeQueries: string[];
  tags: string[];
  metadata?: Record<string, string | number | boolean | null>;
};

const contentIndexText: Record<SiteLocale, { displayName: string; description: string; queries: string[] }> = {
  sk: {
    displayName: "Obsah marosko.sk – návody, videá, kategórie a požičovňa (SK)",
    description:
      "Zoznam všetkého obsahu webu marosko.sk v slovenčine: prehľady kategórií rezbárskeho náradia, návody a články, video ukážky, galéria, PDF katalógy a návody výrobcov a náradie v požičovni s cenami. Každá položka má typ, názov, popis a odkaz.",
    queries: [
      "Ako vyrezať sochu motorovou pílou – návod",
      "Video ukážka kotúča Arbortech na uhlovej brúske",
      "Požičovňa rezbárskeho náradia – cena za deň",
      "Aké nástroje do vŕtačky sa hodia na drevorezbu?",
    ],
  },
  cz: {
    displayName: "Obsah marosko.sk – návody, videa, kategorie a půjčovna (CZ)",
    description:
      "Seznam veškerého obsahu webu marosko.sk v češtině: přehledy kategorií řezbářského nářadí, návody a články, videa, galerie, PDF katalogy a návody výrobců a nářadí v půjčovně s cenami.",
    queries: [
      "Jak vyřezat sochu motorovou pilou – návod",
      "Video ukázka kotouče Arbortech na úhlové brusce",
      "Půjčovna řezbářského nářadí – cena za den",
    ],
  },
  en: {
    displayName: "marosko.sk content – guides, videos, categories and tool rental (EN)",
    description:
      "Index of all content on marosko.sk in English: woodcarving tool category guides, how-to articles, video demos, gallery, manufacturers' PDF catalogues and manuals, and rental tools with prices.",
    queries: [
      "How to carve a sculpture with a chainsaw – step by step",
      "Arbortech angle grinder carving disc video demo",
      "Woodcarving power tool rental in Slovakia – daily price",
    ],
  },
  ro: {
    displayName: "Conținut marosko.sk – ghiduri, videoclipuri, categorii și închiriere (RO)",
    description:
      "Lista întregului conținut al site-ului marosko.sk în română: ghiduri pe categorii de unelte pentru sculptură în lemn, articole, videoclipuri, galerie, cataloage PDF ale producătorilor și unelte de închiriat cu prețuri.",
    queries: [
      "Cum se sculptează o statuie cu drujba – ghid",
      "Videoclip disc Arbortech pe polizor unghiular",
      "Închiriere unelte pentru sculptură în lemn – preț pe zi",
    ],
  },
};

const PDFS: { name: string; slug: string; displayName: string; description: string; queries: string[] }[] = [
  {
    name: "catalog-arbortech-2025",
    slug: "katalog-arbortech-2025-en",
    displayName: "Arbortech product catalogue 2025 (PDF, EN)",
    description: "Arbortech's international 2025 catalogue: power chisels, carving and shaping discs for angle grinders, planing tools, with specifications.",
    queries: ["Arbortech catalogue 2025 PDF", "Which Arbortech disc fits a 115 mm angle grinder?", "Arbortech Ball Gouge, Turbo Plane and Contour Sander specifications"],
  },
  {
    name: "catalog-kirjes",
    slug: "katalog-kirjes",
    displayName: "Kirjes catalogue (PDF)",
    description: "Catalogue of the Swedish brand Kirjes: inflatable sanding system, Orbi Cut and tools for rough shaping, sanding and polishing wood with a drill or grinder.",
    queries: ["Kirjes sanding system catalogue", "Orbi Cut wood shaping attachment for a drill", "Kirjes katalóg PDF"],
  },
  {
    name: "catalog-manpa",
    slug: "katalog-manpa",
    displayName: "Manpa catalogue (PDF)",
    description: "Catalogue of the South Korean brand Manpa: angle grinder extension arms, carving heads, burning and shaping burrs for woodcarving.",
    queries: ["Manpa flexible shaft arm for angle grinder", "Manpa katalóg PDF", "Manpa carving burrs catalogue"],
  },
  {
    name: "manual-arbortech-turbo-plane",
    slug: "navod-arbortech-turbo-plane",
    displayName: "Arbortech Turbo Plane – instruction card (PDF)",
    description: "Official multilingual instruction card for the Arbortech Turbo Plane disc: mounting on an angle grinder and safe use.",
    queries: ["How to mount Arbortech Turbo Plane on an angle grinder", "Arbortech Turbo Plane návod na použitie"],
  },
];

export function buildSiteArdManifest() {
  const locales: SiteLocale[] = ["sk", "cz", "en", "ro"];
  const contentEntries: ArdEntry[] = locales.map((locale) => ({
    identifier: `urn:air:${PUBLISHER}:content-index-${locale}`,
    displayName: contentIndexText[locale].displayName,
    type: "application/json",
    url: `${SITE_URL}/api/site-content?lang=${locale}`,
    description: contentIndexText[locale].description,
    representativeQueries: contentIndexText[locale].queries,
    tags: ["content-index", "woodcarving", "guides", "videos", "tool-rental", locale],
    metadata: { language: locale, search: `${SITE_URL}/api/site-search?lang=${locale}&q=` },
  }));

  const sitemaps: ArdEntry[] = [
    {
      identifier: `urn:air:${PUBLISHER}:sitemap`,
      displayName: "Mapa stránok marosko.sk",
      type: "application/xml",
      url: `${SITE_URL}/sitemap.xml`,
      description: "XML mapa všetkých stránok webu marosko.sk (SK, CZ, EN, RO): kategórie, návody, videá, galéria, blog, požičovňa.",
      representativeQueries: ["Zoznam všetkých stránok marosko.sk", "Všetky návody a články o rezbárskom náradí na marosko.sk"],
      tags: ["sitemap"],
    },
    {
      identifier: `urn:air:${PUBLISHER}:video-sitemap`,
      displayName: "Video sitemap marosko.sk",
      type: "application/xml",
      url: `${SITE_URL}/videositemap.xml`,
      description: "Všetky videá na marosko.sk: ukážky rezbárskeho náradia Arbortech, Manpa, Kirjes a postupy rezby s náhľadmi a popismi.",
      representativeQueries: ["Video ukážky rezbárskeho náradia", "Arbortech Power Carving Unit video"],
      tags: ["sitemap", "video"],
    },
    {
      identifier: `urn:air:${PUBLISHER}:image-sitemap`,
      displayName: "Image sitemap marosko.sk",
      type: "application/xml",
      url: `${SITE_URL}/imagesitemap.xml`,
      description: "Fotografie náradia a hotových rezbárskych prác na marosko.sk s popismi.",
      representativeQueries: ["Fotky frézovacích kotúčov do uhlovej brúsky", "Ukážky rezbárskych prác"],
      tags: ["sitemap", "images"],
    },
  ];

  // URLs come from the downloads list on /navody, so they never drift.
  const pdfEntries: ArdEntry[] = PDFS.flatMap((pdf) => {
    const file = pdfGuides.find((guide) => guide.slug === pdf.slug)?.fileUrl;
    return file ? [{ ...pdf, url: /^https?:/.test(file) ? file : `${SITE_URL}${file}` }] : [];
  }).map((pdf) => ({
    identifier: `urn:air:${PUBLISHER}:${pdf.name}`,
    displayName: pdf.displayName,
    type: "application/pdf",
    url: pdf.url,
    description: pdf.description,
    representativeQueries: pdf.queries,
    tags: ["pdf", "catalogue", "manual"],
  }));

  return {
    // Top-level members other than `entries` are ignored by ARD; they only
    // describe the publisher for people reading the file.
    name: "marosko.sk – rezbárske náradie, návody a požičovňa",
    publisher: { name: COMPANY_NAME, url: `${SITE_URL}/`, email: COMPANY_EMAIL },
    llmsTxt: `${SITE_URL}/llms.txt`,
    entries: [...contentEntries, ...sitemaps, ...pdfEntries],
  };
}
