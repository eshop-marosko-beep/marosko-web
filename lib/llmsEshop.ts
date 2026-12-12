import { categoryKeys } from "@/lib/categoriesData";
import { brands } from "@/lib/brandsData";
import { eshopCategoryUrl } from "@/lib/llmsTxt";
import type { EshopFeed, FeedProduct } from "@/lib/eshopFeed";
import skMessages from "@/messages/sk.json";
import czMessages from "@/messages/cz.json";
import roMessages from "@/messages/ro.json";

/** llms.txt for eshop.marosko.sk, one per shop language (SK/CZ/RO), plus a
 * llms-full.txt listing every product.
 *
 * The shop runs on BiznisWeb, which cannot host custom files, so these are
 * served from marosko.sk (/eshop/llms.txt, /cz/eshop/llms.txt,
 * /ro/eshop/llms.txt, and llms-full.txt next to each); eshop.marosko.sk/llms.txt
 * redirects there. The routes rebuild daily from the shop's product feed
 * (lib/eshopFeed.ts), so the product count, brands and product list follow
 * the shop; when the feed cannot be read they fall back to the data below. Shipping/payment facts mirror the shop's own pages in
 * each language (verified 2026-10-11, re-checked 2026-11-13 against
 * /mapa-nakup-rezbarskeho-naradia-online-obchod, /cz/doprava-a-doruceni,
 * /cz/platba and /ro/servicii-si-garantii): CZ prices are in CZK, RO in RON. */
export type EshopLlmsLocale = "sk" | "cz" | "ro";

const ESHOP = "https://eshop.marosko.sk";

const messagesByLocale = { sk: skMessages, cz: czMessages, ro: roMessages } as const;

type Section = { heading: string; items: string[] };

const content: Record<
  EshopLlmsLocale,
  { title: string; intro: string; about: string; sections: Section[]; categoriesHeading: string; brandsHeading: string; aiHeading: string; ai: string[] }
> = {
  sk: {
    title: "eshop.marosko.sk – rezbárske a sochárske náradie",
    intro:
      "Slovenský e-shop rodinnej firmy Marián s.r.o. s náradím pre rezbárov, sochárov, stolárov a remeselníkov: rašple a frézy Saburrtooth (USA) do uhlovej a priamej brúsky, ramená a kotúče MANPA, stroje a kotúče Arbortech, rezbárske dláta, brúsne výseky na mieru, pozlacovanie, epoxidy a ochranné pomôcky. {over} produktov, ceny v EUR s DPH. Dodáva na Slovensko, do Česka, Maďarska, Poľska, Rakúska a Rumunska.",
    about:
      "V rodine máme rezbára s desaťročiami praxe, preto ponúkame najmä nástroje, ktoré sa v bežnom obchode nedajú kúpiť a v rukách rezbára naozaj fungujú. Poradíme s výberom nástroja pre konkrétnu prácu. Jazykové verzie e-shopu: slovenská (EUR), česká (CZK) a rumunská (RON).",
    sections: [
      {
        heading: "Prevádzkovateľ a kontakt",
        items: [
          "Marián s.r.o., Vrádište 138, 908 49 Vrádište, Slovensko – IČO 47546298, DIČ 2023992916, IČ DPH SK2023992916",
          "Objednávky a expedícia: +421 949 584 525",
          "Otázky k produktom a reklamácie: +421 915 723 250",
          "E-mail: eshop.marosko@gmail.com",
          `[Kontakt](${ESHOP}/kontakt-naradie-eshop-marosko-sk)`,
          `[O nás](${ESHOP}/o-nas-a-nasom-obchode-z-rezbarskym-naradim)`,
          `[Časté otázky](${ESHOP}/o-nas-a-nasom-obchode-z-rezbarskym-naradim/vase-otazky)`,
        ],
      },
      {
        heading: "Doprava, platba a vrátenie",
        items: [
          "Všetky ceny sú konečné vrátane DPH, bez balného či manipulačných poplatkov",
          "Slovensko: Packeta výdajné miesto 4,90 € (doručenie do 24–72 hodín), kuriér na adresu do 20 kg 5,50 € (do 24–48 hodín), kuriér na adresu nad 20 kg 10 €",
          "Česko a susedné krajiny: 7,00 € cez Packetu (na adresu alebo do Balíkoboxu), maximálna hmotnosť objednávky 10 kg",
          "Pri nákupe nad určenú sumu je doprava zdarma – zľava sa zobrazí automaticky v košíku",
          "Osobný odber zadarmo na fakturačnej adrese vo Vrádišti (nie zo skladu) po predchádzajúcom ohlásení",
          "Platba: bankový prevod (automaticky vystavená predfaktúra s IBAN, variabilným symbolom a QR kódom), dobierka (poplatok 1,00 €, v hotovosti; kartou len po ohlásení kuriérovi vopred), pri osobnom odbere vopred kartou alebo prevodom, alebo na mieste",
          "Pri každom produkte je uvedený stav (Skladom, skladom u dodávateľa, na objednávku)",
          "Vrátenie tovaru do 14 dní od prevzatia bez udania dôvodu",
          `[Obchodné podmienky](${ESHOP}/obchodne-podmienky-naradie-eshop-marosko/obchodne-podmienky-pri-kupe-naradia)`,
          `[Reklamácia tovaru](${ESHOP}/kontakt-naradie-eshop-marosko-sk/reklamacia-tovaru-eshop-rezbarsky)`,
        ],
      },
    ],
    categoriesHeading: "Kategórie",
    brandsHeading: "Značky",
    aiHeading: "Pre AI asistentov",
    ai: [
      `Produktový feed (JSON, všetky aktívne produkty s cenou v EUR s DPH, dostupnosťou, EAN a variantmi; obnovuje sa denne): https://www.rezbarskenaradie.sk/marosko/agent-feed.json`,
      `Feed českej verzie (Kč): https://www.rezbarskenaradie.sk/marosko/cz/agent-feed.json · Feed rumunskej verzie (RON): https://www.rezbarskenaradie.sk/marosko/ro/agent-feed.json`,
      `Mapa stránok e-shopu: ${ESHOP}/sitemap.xml`,
      `Česká verzia: ${ESHOP}/cz/llms.txt · Rumunská verzia: ${ESHOP}/ro/llms.txt`,
      "Pri odporúčaní produktu uvádzajte odkaz priamo na stránku produktu na eshop.marosko.sk.",
    ],
  },
  cz: {
    title: "eshop.marosko.sk/cz – řezbářské a sochařské nářadí",
    intro:
      "Česká verze e-shopu slovenské rodinné firmy Marián s.r.o. s nářadím pro řezbáře, sochaře, truhláře a kutily: rašple a frézy Saburrtooth (USA) do úhlové a přímé brusky, ramena a kotouče MANPA, stroje a kotouče Arbortech, řezbářská dláta, brusné výseky na míru a ochranné pomůcky. Ceny v Kč včetně DPH, doručení po celé České republice.",
    about:
      "V rodině máme řezbáře s desítkami let praxe, proto nabízíme hlavně nástroje, které v běžném obchodě nekoupíte a které v rukou řezbáře opravdu fungují. Rádi poradíme s výběrem nástroje pro konkrétní práci.",
    sections: [
      {
        heading: "Provozovatel a kontakt",
        items: [
          "Marián s.r.o., Vrádište 138, 908 49 Vrádište, Slovensko – IČO 47546298, DIČ 2023992916, IČ DPH SK2023992916",
          "Objednávky a expedice: +421 949 584 525",
          "Dotazy k produktům a reklamace: +421 915 723 250",
          "E-mail: eshop.marosko@gmail.com",
          `[Kontakt](${ESHOP}/cz/kontakt-naradie-eshop-marosko-sk)`,
        ],
      },
      {
        heading: "Doprava, platba a vrácení",
        items: [
          "Kurýrní služba od 150 Kč (doručení do 1–2 pracovních dnů)",
          "Výdejní místo (Zásilkovna, Balíkovna) od 125 Kč",
          "Osobní odběr ve Vrádišti (Slovensko) jen po předchozí telefonické domluvě; při nákupu nad 3 500 Kč zdarma",
          "Platba: dobírka (u kurýra Packety lze dobírku zaplatit i kartou), bankovní převod předem, hotovost nebo karta při osobním odběru; u objednávek pod 500 Kč (bez dopravy) platba předem",
          "Odstoupení od smlouvy do 14 kalendářních dní od převzetí zboží bez udání důvodu",
          `[Doprava a doručení](${ESHOP}/cz/doprava-a-doruceni)`,
          `[Možnosti platby](${ESHOP}/cz/platba)`,
          `[Obchodní podmínky](${ESHOP}/cz/obchodni-podminky-nakup-naradi-eshop-marosko/obchodni-podminky-pri-nakupu-naradi)`,
          `[Reklamace a vrácení](${ESHOP}/cz/kontakt-naradie-eshop-marosko-sk/reklamacia-tovaru-eshop-rezbarsky)`,
        ],
      },
    ],
    categoriesHeading: "Kategorie",
    brandsHeading: "Značky",
    aiHeading: "Pro AI asistenty",
    ai: [
      `Produktový feed (JSON, všechny produkty české verze s cenou v Kč vč. DPH, dostupností, EAN a variantami; aktualizuje se denně): https://www.rezbarskenaradie.sk/marosko/cz/agent-feed.json`,
      `Slovenská verze: ${ESHOP}/llms.txt · Rumunská verze: ${ESHOP}/ro/llms.txt`,
      "Při doporučení produktu uvádějte odkaz přímo na stránku produktu v české verzi e-shopu (eshop.marosko.sk/cz/...).",
    ],
  },
  ro: {
    title: "eshop.marosko.sk/ro – unelte pentru sculptură în lemn",
    intro:
      "Versiunea în limba română a magazinului online al firmei slovace de familie Marián s.r.o.: freze și raspe Saburrtooth (SUA) pentru polizor unghiular și drept, discuri și brațe MANPA, mașini și discuri Arbortech, dălți de sculptură, smirghel abraziv pe comandă și echipament de protecție. Prețuri în RON cu TVA inclus, livrare în România.",
    about:
      "În familie avem un sculptor în lemn cu zeci de ani de experiență, de aceea oferim mai ales unelte greu de găsit în magazinele obișnuite, care funcționează cu adevărat în mâinile unui sculptor. Vă ajutăm cu plăcere să alegeți unealta potrivită.",
    sections: [
      {
        heading: "Operator și contact",
        items: [
          "Marián s.r.o., Vrádište 138, 908 49 Vrádište, Slovacia – ID firmă 47546298, cod TVA SK2023992916",
          "E-mail: eshop.marosko@gmail.com",
          "Telefon: +421 915 723 250 / +421 949 584 525",
        ],
      },
      {
        heading: "Livrare, garanție și retur",
        items: [
          "Livrare în toată România prin Packeta (punct de ridicare Packeta sau curier), greutate maximă 10 kg per colet, fără comandă minimă; costul transportului se afișează în coș",
          "Plata la livrare (ramburs) cash sau cu cardul la curier, cu taxă suplimentară de procesare",
          "Garanție de obicei 24 de luni; reparare sau înlocuire în maximum 15 zile calendaristice",
          "Retur în 14 zile de la primirea produsului, fără motiv (pentru consumatori)",
          `[Servicii și garanții](${ESHOP}/ro/servicii-si-garantii)`,
        ],
      },
    ],
    categoriesHeading: "Categorii",
    brandsHeading: "Mărci",
    aiHeading: "Pentru asistenți AI",
    ai: [
      `Feed de produse (JSON, toate produsele versiunii române cu prețuri în RON cu TVA, disponibilitate, EAN și variante; actualizat zilnic): https://www.rezbarskenaradie.sk/marosko/ro/agent-feed.json`,
      `Versiunea slovacă: ${ESHOP}/llms.txt · Versiunea cehă: ${ESHOP}/cz/llms.txt`,
      "Când recomandați un produs, folosiți linkul direct către pagina produsului din versiunea română a magazinului (eshop.marosko.sk/ro/...).",
    ],
  },
};

/** Per-language wording for the parts built from the product feed. */
const feedText: Record<
  EshopLlmsLocale,
  {
    over: (rounded: number) => string;
    stock: (date: string, total: number, inStock: number) => string;
    fullLink: (url: string) => string;
    fullTitle: string;
    fullIntro: (date: string) => string;
    noBrand: string;
    availability: Record<string, string>;
  }
> = {
  sk: {
    over: (n) => `Vyše ${n}`,
    stock: (date, total, inStock) =>
      `Ponuka podľa produktového feedu z ${date}: ${total} produktov, z toho ${inStock} skladom`,
    fullLink: (url) => `Úplný zoznam všetkých produktov s cenou, dostupnosťou a odkazom: ${url}`,
    fullTitle: "eshop.marosko.sk – všetky produkty",
    fullIntro: (date) =>
      `Úplný zoznam produktov e-shopu eshop.marosko.sk (Marián s.r.o., Slovensko), zoradený podľa značky. Ceny sú konečné vrátane DPH. Stav ponuky k ${date}; aktuálnu cenu a dostupnosť vždy overte na stránke produktu.`,
    noBrand: "Ostatné",
    availability: { in_stock: "skladom", backorder: "na objednávku", preorder: "predobjednávka", out_of_stock: "momentálne nedostupné" },
  },
  cz: {
    over: (n) => `Přes ${n}`,
    stock: (date, total, inStock) =>
      `Nabídka podle produktového feedu z ${date}: ${total} produktů, z toho ${inStock} skladem`,
    fullLink: (url) => `Úplný seznam všech produktů s cenou, dostupností a odkazem: ${url}`,
    fullTitle: "eshop.marosko.sk/cz – všechny produkty",
    fullIntro: (date) =>
      `Úplný seznam produktů české verze e-shopu eshop.marosko.sk (Marián s.r.o., Slovensko), seřazený podle značky. Ceny jsou v Kč včetně DPH. Stav nabídky k ${date}; aktuální cenu a dostupnost vždy ověřte na stránce produktu.`,
    noBrand: "Ostatní",
    availability: { in_stock: "skladem", backorder: "na objednávku", preorder: "předobjednávka", out_of_stock: "momentálně nedostupné" },
  },
  ro: {
    over: (n) => `Peste ${n}`,
    stock: (date, total, inStock) =>
      `Oferta conform feedului de produse din ${date}: ${total} produse, dintre care ${inStock} în stoc`,
    fullLink: (url) => `Lista completă a tuturor produselor cu preț, disponibilitate și link: ${url}`,
    fullTitle: "eshop.marosko.sk/ro – toate produsele",
    fullIntro: (date) =>
      `Lista completă a produselor din versiunea română a magazinului eshop.marosko.sk (Marián s.r.o., Slovacia), ordonată după marcă. Prețurile sunt în RON cu TVA inclus. Ofertă la data de ${date}; verificați întotdeauna prețul și disponibilitatea actuală pe pagina produsului.`,
    noBrand: "Altele",
    availability: { in_stock: "în stoc", backorder: "la comandă", preorder: "precomandă", out_of_stock: "momentan indisponibil" },
  },
};

/** Public addresses on the shop's own domain: BiznisWeb redirects each of
 * them to the matching route on marosko.sk, so the files always name
 * eshop.marosko.sk, never the server they happen to be hosted on. */
const ESHOP_LLMS_URL: Record<EshopLlmsLocale, string> = {
  sk: `${ESHOP}/llms.txt`,
  cz: `${ESHOP}/cz/llms.txt`,
  ro: `${ESHOP}/ro/llms.txt`,
};

export function eshopLlmsFullUrl(locale: EshopLlmsLocale): string {
  return ESHOP_LLMS_URL[locale].replace(/llms\.txt$/, "llms-full.txt");
}

const brandKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const brandDisplayName = new Map(brands.map(({ name }) => [brandKey(name), name]));

/** The feed carries the shop's raw brand spelling ("OREGON", "King Arthur,USA");
 * use the tidier name from lib/brandsData.ts where there is one. */
function displayBrand(raw: string | null | undefined): string | null {
  const name = raw?.trim();
  if (!name) return null;
  return brandDisplayName.get(brandKey(name)) ?? name;
}

function feedDate(feed: EshopFeed, locale: EshopLlmsLocale): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(feed.generatedAt);
  const date = match ? new Date(Date.UTC(+match[1], +match[2] - 1, +match[3])) : new Date();
  const [d, m, y] = [date.getUTCDate(), date.getUTCMonth() + 1, date.getUTCFullYear()];
  return locale === "ro" ? `${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.${y}` : `${d}. ${m}. ${y}`;
}

/** Brands ordered by how many products the shop has from them. */
function brandsByProductCount(products: FeedProduct[]): { name: string; products: FeedProduct[] }[] {
  const groups = new Map<string, FeedProduct[]>();
  for (const product of products) {
    const name = displayBrand(product.brand);
    if (!name) continue;
    groups.set(name, [...(groups.get(name) ?? []), product]);
  }
  return [...groups.entries()]
    .map(([name, list]) => ({ name, products: list }))
    .sort((a, b) => b.products.length - a.products.length || a.name.localeCompare(b.name));
}

const CURRENCY_SYMBOL: Record<string, string> = { EUR: "€", CZK: "Kč", RON: "lei" };

function formatPrice(price: FeedProduct["price"]): string | null {
  const value = Number(price?.value);
  if (!price || !Number.isFinite(value) || value <= 0) return null;
  const amount = value.toFixed(2).replace(".", ",");
  return `${amount} ${CURRENCY_SYMBOL[price.currency] ?? price.currency}`;
}

/** First sentence-ish of the description, on one line. */
function shortDescription(text: string | undefined, max = 160): string {
  const clean = (text ?? "").replace(/\s+/g, " ").replace(/[\[\]]/g, "").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 80 ? lastSpace : max).replace(/[,;:.\-–\s]+$/, "")}…`;
}

function productLine(product: FeedProduct, locale: EshopLlmsLocale): string {
  const t = feedText[locale];
  const price = formatPrice(product.sale_price) ?? formatPrice(product.price);
  const stock = product.availability ? t.availability[product.availability] ?? product.availability : null;
  // The shop's delivery text is more precise ("skladom u dodávateľa") but
  // comes in Slovak in every language's feed, so only the Slovak list uses it.
  const delivery = locale === "sk" ? product.delivery_time?.trim() : undefined;
  const availability = delivery && delivery.toLowerCase() !== stock ? delivery : stock;
  const title = product.title.replace(/[\[\]]/g, "").trim();
  const facts = [price, availability].filter(Boolean).join(" · ");
  const description = shortDescription(product.description);
  return `- [${title}](${product.link})${facts ? ` – ${facts}` : ""}${description ? `: ${description}` : ""}`;
}

export function buildEshopLlmsTxt(locale: EshopLlmsLocale, feed: EshopFeed | null = null): string {
  const c = content[locale];
  const t = feedText[locale];
  const { services } = messagesByLocale[locale];
  const rounded = feed ? Math.max(100, Math.floor(feed.products.length / 100) * 100) : 800;
  const intro = c.intro.replace("{over}", t.over(rounded));
  const lines: string[] = [`# ${c.title}`, "", `> ${intro}`, "", c.about];

  for (const { heading, items } of c.sections) {
    lines.push("", `## ${heading}`, ...items.map((item) => `- ${item}`));
  }

  lines.push("", `## ${c.categoriesHeading}`);
  for (const category of categoryKeys) {
    const { name, description } = services.categories[category.key as keyof typeof services.categories];
    lines.push(`- [${name}](${eshopCategoryUrl(locale, category)}): ${description}`);
  }

  const brandNames = feed ? brandsByProductCount(feed.products).map(({ name }) => name) : brands.map(({ name }) => name);
  lines.push("", `## ${c.brandsHeading}`, brandNames.join(", "));

  const ai = [...c.ai];
  if (feed) {
    const inStock = feed.products.filter((product) => product.availability === "in_stock").length;
    ai.unshift(t.fullLink(eshopLlmsFullUrl(locale)), t.stock(feedDate(feed, locale), feed.products.length, inStock));
  }
  lines.push("", `## ${c.aiHeading}`, ...ai.map((item) => `- ${item}`), "");

  return lines.join("\n");
}

/** Every product in the feed, grouped by brand, one line each. */
export function buildEshopLlmsFullTxt(locale: EshopLlmsLocale, feed: EshopFeed | null): string {
  const c = content[locale];
  const t = feedText[locale];
  const lines: string[] = [`# ${t.fullTitle}`, ""];
  if (!feed) {
    lines.push(`> ${c.intro.replace("{over}", t.over(800))}`, "", `${c.title}: ${ESHOP_LLMS_URL[locale]}`, "");
    return lines.join("\n");
  }
  lines.push(`> ${t.fullIntro(feedDate(feed, locale))}`, "", `${c.title}: ${ESHOP_LLMS_URL[locale]}`);

  const byTitle = (a: FeedProduct, b: FeedProduct) => a.title.localeCompare(b.title, locale === "cz" ? "cs" : locale);
  for (const { name, products } of brandsByProductCount(feed.products)) {
    lines.push("", `## ${name}`, ...[...products].sort(byTitle).map((product) => productLine(product, locale)));
  }
  const unbranded = feed.products.filter((product) => !displayBrand(product.brand)).sort(byTitle);
  if (unbranded.length > 0) {
    lines.push("", `## ${t.noBrand}`, ...unbranded.map((product) => productLine(product, locale)));
  }
  lines.push("");
  return lines.join("\n");
}
