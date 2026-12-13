/*
 * WebMCP for eshop.marosko.sk (https://webmachinelearning.github.io/webmcp/).
 *
 * Inserted into the shop through BiznisWeb's code insertion as
 *   <script src="https://www.marosko.sk/eshop/webmcp.js" defer></script>
 * and served from marosko.sk, so it can change without touching BiznisWeb.
 *
 * - Registers one read-only tool, "search_products": an AI agent in the
 *   browser can search the shop's products and gets titles, prices,
 *   availability and links (data from the shop's product feed, through
 *   https://www.marosko.sk/api/eshop-search). It never touches the cart.
 * - Describes the shop's own search form with the declarative WebMCP
 *   attributes (toolname, tooldescription, toolparamdescription).
 * - Describes the contact form ("Rýchly kontakt / Napíšte nám") the same
 *   way, without toolautosubmit: an agent may fill it in, but the message is
 *   sent only when the visitor clicks the button.
 *
 * Browsers without WebMCP ignore all of this.
 */
(function () {
  "use strict";

  // Chrome origin trial token for https://eshop.marosko.sk (feature WebMCP,
  // Chrome 149-162, expires 2027-03-30). Turns WebMCP on in regular Chrome
  // for the shop's visitors. Tokens are public by design. Renew it before it
  // expires at https://developer.chrome.com/origintrials (My Registrations).
  var ORIGIN_TRIAL_TOKEN =
    "AhiTYW46mANDbebuRHAxV8ioqhLi6JZ9NsSexYVSY5SjfWy6i5jFaU0ltY4sZFWHznqjMi/HtW85sVm5seNtoAAAAABQeyJvcmlnaW4iOiJodHRwczovL2VzaG9wLm1hcm9za28uc2s6NDQzIiwiZmVhdHVyZSI6IldlYk1DUCIsImV4cGlyeSI6MTgwNjM2NDgwMH0=";
  if (location.hostname === "eshop.marosko.sk") {
    var trial = document.createElement("meta");
    trial.httpEquiv = "origin-trial";
    trial.content = ORIGIN_TRIAL_TOKEN;
    document.head.appendChild(trial);
  }

  var API = "https://www.marosko.sk/api/eshop-search";
  var path = location.pathname;
  var lang = /^\/cz(\/|$)/.test(path) ? "cz" : /^\/ro(\/|$)/.test(path) ? "ro" : "sk";

  var text = {
    sk: {
      title: "Vyhľadať produkt",
      description:
        "Vyhľadá produkty v e-shope eshop.marosko.sk (rezbárske a sochárske náradie: rašple a frézy Saburrtooth, kotúče Arbortech a MANPA, rezbárske dláta, brúsne výseky, nástroje do uhlovej, priamej brúsky a vŕtačky). Vráti názov, cenu v EUR s DPH, dostupnosť, výrobcu a odkaz na stránku produktu.",
      query: "Čo hľadať, napr. názov produktu, výrobcu alebo použitie (\"rašpľa do uhlovej brúsky\", \"Arbortech\", \"dláto\").",
      formName: "vyhladavanie-na-stranke",
      formDescription: "Vyhľadávanie v e-shope eshop.marosko.sk. Otvorí stránku s nájdenými produktmi, kategóriami a značkami.",
      formWord: "Hľadaný výraz, napr. názov produktu, značka alebo typ nástroja.",
      contactName: "kontaktny-formular",
      contactDescription: "Kontaktný formulár e-shopu eshop.marosko.sk: pošle otázku alebo správu predajcovi (Marián s.r.o.). Vyplňte údaje a správu zákazníka; overovací kód z obrázka opíše zákazník sám a správu odošle on tlačidlom. Odpoveď príde na zadaný e-mail.",
      contactCaptcha: "Overovací kód z obrázka. Vyplní ho zákazník sám.",
    },
    cz: {
      title: "Vyhledat produkt",
      description:
        "Vyhledá produkty v české verzi e-shopu eshop.marosko.sk (řezbářské a sochařské nářadí: rašple a frézy Saburrtooth, kotouče Arbortech a MANPA, řezbářská dláta, brusné výseky). Vrátí název, cenu v Kč s DPH, dostupnost, výrobce a odkaz na produkt.",
      query: "Co hledat, např. název produktu, výrobce nebo použití (\"rašple do úhlové brusky\", \"Arbortech\").",
      formName: "vyhledavani-na-strance",
      formDescription: "Vyhledávání v české verzi e-shopu eshop.marosko.sk. Otevře stránku s nalezenými produkty.",
      formWord: "Hledaný výraz, např. název produktu, značka nebo typ nástroje.",
      contactName: "kontaktni-formular",
      contactDescription: "Kontaktní formulář e-shopu eshop.marosko.sk: pošle dotaz nebo zprávu prodejci (Marián s.r.o.). Vyplňte údaje a zprávu zákazníka; ověřovací kód z obrázku opíše zákazník sám a zprávu odešle tlačítkem. Odpověď přijde na zadaný e-mail.",
      contactCaptcha: "Ověřovací kód z obrázku. Vyplní ho zákazník sám.",
    },
    ro: {
      title: "Caută produs",
      description:
        "Caută produse în versiunea română a magazinului eshop.marosko.sk (unelte pentru sculptură în lemn: freze și raspe Saburrtooth, discuri Arbortech și MANPA, dălți, smirghel). Returnează denumirea, prețul în RON cu TVA, disponibilitatea, producătorul și linkul produsului.",
      query: "Ce să caute, de ex. denumirea produsului, producătorul sau utilizarea (\"freză pentru polizor unghiular\", \"Arbortech\").",
      formName: "cautare-pe-site",
      formDescription: "Căutare în versiunea română a magazinului eshop.marosko.sk. Deschide pagina cu produsele găsite.",
      formWord: "Termenul căutat, de ex. denumirea produsului, marca sau tipul uneltei.",
      contactName: "formular-de-contact",
      contactDescription: "Formularul de contact al magazinului eshop.marosko.sk: trimite o întrebare sau un mesaj vânzătorului (Marián s.r.o.). Completați datele și mesajul clientului; codul de verificare din imagine îl introduce clientul, care trimite mesajul cu butonul. Răspunsul vine pe e-mailul indicat.",
      contactCaptcha: "Codul de verificare din imagine. Îl completează clientul.",
    },
  }[lang];

  // Declarative WebMCP: describe the shop's search form.
  function describeSearchForm() {
    var form = document.querySelector("form.siteSearchForm");
    if (!form || form.hasAttribute("toolname")) return;
    // Chrome checks the form on every attribute change and reports whichever
    // of toolname/tooldescription is still missing, so the attributes are set
    // while the form is briefly out of the page (the same element goes back,
    // with its event listeners).
    var parent = form.parentNode;
    var next = form.nextSibling;
    parent.removeChild(form);
    form.setAttribute("tooldescription", text.formDescription);
    var input = form.querySelector('input[name="word"]');
    if (input) input.setAttribute("toolparamdescription", text.formWord);
    form.setAttribute("toolname", text.formName);
    parent.insertBefore(form, next);
  }

  // Sets WebMCP attributes on a form while it is briefly out of the page (see
  // describeSearchForm), toolname last.
  function annotateDetached(form, name, description, fields) {
    var parent = form.parentNode;
    var next = form.nextSibling;
    parent.removeChild(form);
    form.setAttribute("tooldescription", description);
    fields(form);
    form.setAttribute("toolname", name);
    parent.insertBefore(form, next);
  }

  // Declarative WebMCP: the contact form(s) built in BiznisWeb (/f/submit/<id>).
  // No toolautosubmit, so the visitor always sends the message.
  function describeContactForms() {
    var forms = document.querySelectorAll('form[action*="/f/submit/"]:not([toolname])');
    for (var i = 0; i < forms.length; i++) {
      annotateDetached(
        forms[i],
        text.contactName + (i ? "-" + (i + 1) : ""),
        text.contactDescription,
        function (form) {
          var inputs = form.querySelectorAll("input:not([type=hidden]), textarea, select");
          for (var j = 0; j < inputs.length; j++) {
            var input = inputs[j];
            if (input.name === "captcha") {
              input.setAttribute("toolparamdescription", text.contactCaptcha);
              continue;
            }
            var row = input.closest(".formFieldBRow");
            var title = row && row.querySelector(".formFieldBTitle");
            var label = title ? title.textContent.replace(/\*/g, "").replace(/\s+/g, " ").trim() : "";
            if (label) input.setAttribute("toolparamdescription", label);
          }
        }
      );
    }
  }

  // Imperative WebMCP: the search_products tool.
  function registerSearchTool() {
    var modelContext = document.modelContext || navigator.modelContext;
    if (!modelContext || typeof modelContext.registerTool !== "function") return;

    var tool = {
      name: "search_products",
      title: text.title,
      description: text.description,
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: text.query },
          inStockOnly: { type: "boolean", description: "Only products in stock. Default false." },
          limit: { type: "integer", minimum: 1, maximum: 20, description: "Maximum number of results. Default 10." },
        },
        required: ["query"],
      },
      annotations: { readOnlyHint: true },
      execute: function (input, options) {
        var params = new URLSearchParams({ q: String((input && input.query) || ""), lang: lang });
        if (input && input.limit) params.set("limit", String(input.limit));
        if (input && input.inStockOnly) params.set("inStock", "1");
        return fetch(API + "?" + params.toString(), { signal: options && options.signal })
          .then(function (response) {
            if (!response.ok) throw new Error("Search failed (HTTP " + response.status + ")");
            return response.json();
          });
      },
    };

    try {
      var registered = modelContext.registerTool(tool);
      if (registered && typeof registered.catch === "function") registered.catch(function () {});
    } catch (error) {
      // Already registered, or an older implementation: nothing to do.
    }
  }

  function init() {
    describeSearchForm();
    describeContactForms();
    registerSearchTool();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
