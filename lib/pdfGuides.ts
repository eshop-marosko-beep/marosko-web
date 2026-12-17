export type PdfGuide = {
  slug: string;
  fileUrl: string;
  /** Per-locale override of fileUrl, for documents translated into every
   * site language (e.g. legal documents). Falls back to fileUrl when the
   * current locale has no entry. */
  fileUrlByLocale?: Record<string, string>;
  fileSize: string;
  translationKey: string;
};

export const pdfGuides: PdfGuide[] = [
  {
    slug: "obchodne-podmienky",
    fileUrl: "/pdfs/obchodne-podmienky-sk.pdf",
    fileUrlByLocale: {
      cz: "/pdfs/obchodni-podminky-cz.pdf",
      en: "/pdfs/terms-and-conditions-en.pdf",
      ro: "/pdfs/conditii-comerciale-ro.pdf",
    },
    fileSize: "0,1 MB",
    translationKey: "obchodnePodmienky",
  },
  {
    slug: "katalog-arbortech",
    fileUrl: "/pdfs/arbortech-katalog-2025-sk.pdf",
    fileSize: "2,8 MB",
    translationKey: "katalogArbortech",
  },
  {
    slug: "katalog-arbortech-2025-en",
    fileUrl: "/pdfs/arbortech-katalog-2025-en.pdf",
    fileSize: "6,0 MB",
    translationKey: "katalogArbortech2025En",
  },
  {
    slug: "navod-arbortech-woodcarver-industrial",
    fileUrl:
      "https://eshop.marosko.sk/files/na-drevo/arbortech/industrial/arbortech-industrial-woodcarver-manual-indpkbook100.pdf",
    fileSize: "2,8 MB",
    translationKey: "navodArbortechWoodcarver",
  },
  {
    slug: "navod-arbortech-turbo-plane",
    fileUrl: "/pdfs/arbortech-turbo-plane-karta.pdf",
    fileSize: "0,5 MB",
    translationKey: "navodArbortechTurboPlane",
  },
  {
    slug: "navod-arbortech-mini-carver",
    fileUrl: "/pdfs/arbortech-mini-carver-manual-minfg600.pdf",
    fileSize: "17,1 MB",
    translationKey: "navodArbortechMiniCarver",
  },
  {
    slug: "navod-arbortech-mini-carver-mg-trade",
    fileUrl: "/pdfs/arbortech-mini-carver-mg-trade-manual-minfg900.pdf",
    fileSize: "0,8 MB",
    translationKey: "navodArbortechMiniCarverMg",
  },
  {
    slug: "navod-arbortech-mini-grinder",
    fileUrl: "/pdfs/arbortech-mini-grinder-manual-minfg300.pdf",
    fileSize: "0,7 MB",
    translationKey: "navodArbortechMiniGrinder",
  },
  {
    slug: "katalog-kirjes",
    fileUrl: "https://eshop.marosko.sk/files/kirjes/catalog-kirjes.pdf",
    fileSize: "14,6 MB",
    translationKey: "katalogKirjes",
  },
  {
    slug: "katalog-manpa",
    fileUrl:
      "https://eshop.marosko.sk/files/na-drevo/do-uhlovych-brusok/manpa-nadstavec/2020-new-manpatools-catalog.pdf",
    fileSize: "1,2 MB",
    translationKey: "katalogManpa",
  },
  {
    slug: "reklamacny-formular",
    fileUrl: "https://eshop.marosko.sk/files/dokumenty/reklamacny-formular.pdf",
    fileSize: "0,3 MB",
    translationKey: "reklamacnyFormular",
  },
  {
    slug: "reklamacny-protokol",
    fileUrl: "https://eshop.marosko.sk/files/dokumenty/reklamacny-protokol.pdf",
    fileSize: "0,3 MB",
    translationKey: "reklamacnyProtokol",
  },
];
