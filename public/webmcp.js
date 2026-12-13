/*
 * WebMCP for www.marosko.sk (https://webmachinelearning.github.io/webmcp/).
 * Loaded on every page by app/[locale]/layout.tsx. The e-shop has its own
 * script (public/eshop/webmcp.js); this one is for marosko.sk only.
 *
 * Read-only tools for AI agents in the browser:
 * - search_site: guides, articles, videos, category overviews, PDF catalogues
 *   and rental tools on marosko.sk (/api/site-search).
 * - search_products: products of eshop.marosko.sk, the shop this site
 *   presents (/api/eshop-search).
 * - check_rental_availability: which days a rental tool is fully booked
 *   (/api/rental/availability). It never books anything.
 * The contact form is described declaratively in components/ContactForm.tsx.
 *
 * Browsers without WebMCP ignore all of this.
 */
(function () {
  "use strict";

  // Chrome origin trial token for https://www.marosko.sk (feature WebMCP,
  // expires 2027-03-30). Turns WebMCP on in regular Chrome for visitors.
  // Tokens are public by design. Renew it before it expires at
  // https://developer.chrome.com/origintrials (My Registrations).
  var ORIGIN_TRIAL_TOKEN =
    "Ak1RzUDz40pYgfGeoDCHq6kxe4Pmx+KL+LAGek/KiR7lURYOJMNJ+VaRPG42ipVPzwegZPncm6Hi0m2AyGLJ2QAAAABOeyJvcmlnaW4iOiJodHRwczovL3d3dy5tYXJvc2tvLnNrOjQ0MyIsImZlYXR1cmUiOiJXZWJNQ1AiLCJleHBpcnkiOjE4MDYzNjQ4MDB9";
  if (ORIGIN_TRIAL_TOKEN && location.hostname === "www.marosko.sk") {
    var trial = document.createElement("meta");
    trial.httpEquiv = "origin-trial";
    trial.content = ORIGIN_TRIAL_TOKEN;
    document.head.appendChild(trial);
  }

  // The site navigates without page loads, so the language is read when a
  // tool runs; the descriptions use the language of the first page.
  function currentLang() {
    var match = /^\/(cz|en|ro)(\/|$)/.exec(location.pathname);
    return match ? match[1] : "sk";
  }
  var lang = currentLang();

  var text = {
    sk: {
      siteTitle: "Hľadať na marosko.sk",
      siteDescription:
        "Vyhľadá obsah webu marosko.sk (Marián s.r.o., rezbárske a sochárske náradie): návody a články o rezbe, video ukážky náradia (Arbortech, Manpa, Kirjes, Saburrtooth), prehľady kategórií náradia, galériu, PDF katalógy a návody výrobcov a náradie v požičovni s cenami. Vráti typ, názov, popis a odkaz.",
      siteQuery: "Čo hľadať, napr. \"socha motorovou pílou\", \"Arbortech video\", \"požičovňa\", \"nástroje do vŕtačky\".",
      productsTitle: "Vyhľadať produkt v e-shope",
      productsDescription:
        "Vyhľadá produkty v e-shope eshop.marosko.sk, ktorý web marosko.sk predstavuje (rašple a frézy Saburrtooth, kotúče Arbortech a MANPA, rezbárske dláta, brúsne výseky). Vráti názov, cenu s DPH, dostupnosť, výrobcu a odkaz na produkt v e-shope.",
      productsQuery: "Názov produktu, výrobca alebo použitie, napr. \"rašpľa do uhlovej brúsky\".",
      rentalTitle: "Overiť voľný termín v požičovni",
      rentalDescription:
        "Zistí, ktoré dni je náradie z požičovne marosko.sk úplne obsadené. Náradie nájdete nástrojom search_site (typ rental); odkaz má tvar /pozicovna/<nazov>. Nič nerezervuje – rezerváciu robí zákazník sám po prihlásení na stránke náradia.",
      rentalTool: "Náradie z požičovne: jeho odkaz z marosko.sk/pozicovna alebo posledná časť odkazu.",
    },
    cz: {
      siteTitle: "Hledat na marosko.sk",
      siteDescription:
        "Vyhledá obsah webu marosko.sk (řezbářské a sochařské nářadí): návody a články, videa nářadí (Arbortech, Manpa, Kirjes, Saburrtooth), přehledy kategorií, galerii, PDF katalogy a nářadí v půjčovně s cenami. Vrátí typ, název, popis a odkaz.",
      siteQuery: "Co hledat, např. \"socha motorovou pilou\", \"Arbortech video\", \"půjčovna\".",
      productsTitle: "Vyhledat produkt v e-shopu",
      productsDescription:
        "Vyhledá produkty v české verzi e-shopu eshop.marosko.sk (rašple a frézy Saburrtooth, kotouče Arbortech a MANPA, řezbářská dláta). Vrátí název, cenu v Kč s DPH, dostupnost a odkaz na produkt.",
      productsQuery: "Název produktu, výrobce nebo použití, např. \"rašple do úhlové brusky\".",
      rentalTitle: "Ověřit volný termín v půjčovně",
      rentalDescription:
        "Zjistí, které dny je nářadí z půjčovny marosko.sk plně obsazené. Nářadí najdete nástrojem search_site (typ rental). Nic nerezervuje – rezervaci dělá zákazník sám po přihlášení.",
      rentalTool: "Nářadí z půjčovny: jeho odkaz z marosko.sk nebo poslední část odkazu.",
    },
    en: {
      siteTitle: "Search marosko.sk",
      siteDescription:
        "Searches the content of marosko.sk (Marián s.r.o., woodcarving and sculpting tools, Slovakia): how-to guides and articles, tool demo videos (Arbortech, Manpa, Kirjes, Saburrtooth), tool category overviews, gallery, manufacturers' PDF catalogues and manuals, and rental tools with prices. Returns type, title, description and link.",
      siteQuery: "What to look for, e.g. \"chainsaw sculpture\", \"Arbortech video\", \"rental\", \"drill attachments\".",
      productsTitle: "Search the e-shop",
      productsDescription:
        "Searches products of eshop.marosko.sk, the shop this site presents (Saburrtooth rasps and burrs, Arbortech and MANPA discs, carving chisels, sanding discs). Returns title, price in EUR with VAT, availability, brand and product link. Product texts are in Slovak.",
      productsQuery: "Product name, brand or use, e.g. \"Arbortech\", \"angle grinder rasp\".",
      rentalTitle: "Check rental availability",
      rentalDescription:
        "Lists the days a tool from the marosko.sk rental is fully booked. Find tools with search_site (type rental); their link is /en/pozicovna/<name>. It books nothing: customers book themselves after signing in on the tool's page.",
      rentalTool: "The rental tool: its marosko.sk link or the last part of that link.",
    },
    ro: {
      siteTitle: "Caută pe marosko.sk",
      siteDescription:
        "Caută în conținutul site-ului marosko.sk (unelte pentru sculptură în lemn): ghiduri și articole, videoclipuri cu unelte (Arbortech, Manpa, Kirjes, Saburrtooth), categorii de unelte, galerie, cataloage PDF și unelte de închiriat cu prețuri. Returnează tipul, titlul, descrierea și linkul.",
      siteQuery: "Ce să caute, de ex. \"statuie cu drujba\", \"Arbortech video\", \"închiriere\".",
      productsTitle: "Caută produs în magazin",
      productsDescription:
        "Caută produse în versiunea română a magazinului eshop.marosko.sk (freze Saburrtooth, discuri Arbortech și MANPA, dălți). Returnează denumirea, prețul în RON cu TVA, disponibilitatea și linkul produsului.",
      productsQuery: "Denumirea produsului, producătorul sau utilizarea, de ex. \"freză pentru polizor unghiular\".",
      rentalTitle: "Verifică disponibilitatea la închiriere",
      rentalDescription:
        "Arată zilele în care o unealtă de închiriat de pe marosko.sk este complet rezervată. Uneltele se găsesc cu search_site (tip rental). Nu rezervă nimic – clientul rezervă singur după autentificare.",
      rentalTool: "Unealta de închiriat: linkul ei de pe marosko.sk sau ultima parte a linkului.",
    },
  }[lang];

  function getJson(url, signal) {
    return fetch(url, { signal: signal }).then(function (response) {
      return response.json().then(function (body) {
        if (!response.ok) throw new Error((body && body.error) || "HTTP " + response.status);
        return body;
      });
    });
  }

  var tools = [
    {
      name: "search_site",
      title: text.siteTitle,
      description: text.siteDescription,
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: text.siteQuery },
          type: {
            type: "string",
            enum: ["page", "category", "article", "blog", "video", "gallery", "pdf", "rental"],
            description: "Only one kind of content (optional): page, category (tool category guide), article (how-to), blog, video, gallery, pdf (catalogue or manual), rental (tool for rent, with prices).",
          },
          limit: { type: "integer", minimum: 1, maximum: 20, description: "Maximum number of results. Default 10." },
        },
        required: ["query"],
      },
      annotations: { readOnlyHint: true },
      execute: function (input, options) {
        var params = new URLSearchParams({ q: String((input && input.query) || ""), lang: currentLang() });
        if (input && input.type) params.set("type", String(input.type));
        if (input && input.limit) params.set("limit", String(input.limit));
        return getJson("/api/site-search?" + params.toString(), options && options.signal);
      },
    },
    {
      name: "search_products",
      title: text.productsTitle,
      description: text.productsDescription,
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: text.productsQuery },
          inStockOnly: { type: "boolean", description: "Only products in stock. Default false." },
          limit: { type: "integer", minimum: 1, maximum: 20, description: "Maximum number of results. Default 10." },
        },
        required: ["query"],
      },
      annotations: { readOnlyHint: true },
      execute: function (input, options) {
        var shopLang = currentLang();
        if (shopLang === "en") shopLang = "sk"; // the shop has no English version
        var params = new URLSearchParams({ q: String((input && input.query) || ""), lang: shopLang });
        if (input && input.limit) params.set("limit", String(input.limit));
        if (input && input.inStockOnly) params.set("inStock", "1");
        return getJson("/api/eshop-search?" + params.toString(), options && options.signal);
      },
    },
    {
      name: "check_rental_availability",
      title: text.rentalTitle,
      description: text.rentalDescription,
      inputSchema: {
        type: "object",
        properties: {
          tool: { type: "string", description: text.rentalTool },
          from: { type: "string", format: "date", description: "First day wanted, YYYY-MM-DD (optional)." },
          to: { type: "string", format: "date", description: "Last day wanted, YYYY-MM-DD (optional, default = from)." },
        },
        required: ["tool"],
      },
      annotations: { readOnlyHint: true },
      execute: function (input, options) {
        var raw = String((input && input.tool) || "").trim();
        var slug = raw.replace(/[?#].*$/, "").replace(/\/+$/, "").split("/").pop();
        return getJson("/api/rental/availability?tool=" + encodeURIComponent(slug), options && options.signal).then(function (body) {
          var booked = body.bookedDays || [];
          var result = {
            tool: slug,
            page: location.origin + (currentLang() === "sk" ? "" : "/" + currentLang()) + "/pozicovna/" + slug,
            fullyBookedDays: booked,
            note: "Days not listed are free. Booking is done by the customer on the tool's page after signing in.",
          };
          if (input && input.from) {
            var from = String(input.from);
            var to = String(input.to || input.from);
            var clash = booked.filter(function (day) { return day >= from && day <= to; });
            result.requested = { from: from, to: to, available: clash.length === 0, bookedInRange: clash };
          }
          return result;
        });
      },
    },
  ];

  function register() {
    var modelContext = document.modelContext || navigator.modelContext;
    if (!modelContext || typeof modelContext.registerTool !== "function") return;
    tools.forEach(function (tool) {
      try {
        var registered = modelContext.registerTool(tool);
        if (registered && typeof registered.catch === "function") registered.catch(function () {});
      } catch (error) {
        // Already registered, or an older implementation: nothing to do.
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", register);
  else register();
})();
