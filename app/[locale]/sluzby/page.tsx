import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/navigation";
import { shops } from "@/lib/shopsData";
import { buildMetadata } from "@/lib/seo";
import { getEshopUrl } from "@/lib/eshopUrl";
import { buildBreadcrumbListSchema } from "@/lib/structuredData";
import StructuredData from "@/components/StructuredData";
import type { Metadata } from "next";

// "Služby a spolupráca" (formerly "Naše obchody", /obchody → /sluzby redirect in
// next.config.ts). Top: the company's own services (e-shops, rental). Bottom:
// partnerships (Ahoj financing, Vividium.eu, e-invoicing via efakturujem.eu), as uniform smaller
// banners so the different activities read as one offer, not a scattered list.

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta.shops" });
  return buildMetadata({
    locale,
    path: "/sluzby",
    title: t("title"),
    description: t("description"),
    image: "/og/obchody.jpg",
  });
}

const VIVIDIUM_URL = "https://vividium.eu/";
const EINVOICE_URL = "https://www.efakturujem.eu/";

// Banners not shown yet. Ahoj financing stays hidden until the mandatory
// tied-financial-agent information from Ahoj is ready (texts are in messages
// under shops.ahoj); remove it from this list to publish the banner.
const HIDDEN_PARTNERS: readonly string[] = ["ahoj"];

function IconBank() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M5 10v8m4-8v8m6-8v8m4-8v8M3 21h18M12 3l9 5H3l9-5z" />
    </svg>
  );
}

function IconGlobe() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" />
    </svg>
  );
}

function IconDocument() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-6 h-6" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  );
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("shops");
  const tNav = await getTranslations("navigation");
  const breadcrumbSchema = buildBreadcrumbListSchema(locale, [
    { name: tNav("home"), path: "/" },
    { name: tNav("shops"), path: "/sluzby" },
  ]);

  const otherShops = shops.filter((shop) => !shop.primary);
  const otherShopNames: Record<string, string> = {
    vercajch: "Vercajch.eu",
    "rezbarske-naradie": "RezbárskeNáradie.sk",
  };

  const allPartners = [
    {
      key: "ahoj",
      icon: <IconBank />,
      href: "/kontakt",
      external: false,
      disclosure: t("ahoj.disclosure"),
    },
    { key: "vividium", icon: <IconGlobe />, href: VIVIDIUM_URL, external: true },
    { key: "einvoice", icon: <IconDocument />, href: EINVOICE_URL, external: true },
  ] as const;
  const partners = allPartners.filter((partner) => !HIDDEN_PARTNERS.includes(partner.key));

  const bannerButton =
    "inline-block bg-amber-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-amber-700 transition-colors";

  return (
    <div className="py-8 max-w-6xl mx-auto">
      <StructuredData data={breadcrumbSchema} />
      <h1 className="text-4xl font-bold text-espresso-800 mb-10">{t("title")}</h1>

      <h2 className="text-2xl font-bold text-espresso-800 mb-6">{t("servicesHeading")}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
        <section className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col">
          <div className="relative aspect-[16/9]">
            <Image
              src="/gallery/frezovaci-kotuc-detail-rezbarska-praca.webp"
              alt={t("eshop.title")}
              fill
              sizes="(min-width: 768px) 560px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="p-6 flex flex-col flex-1">
            <h3 className="text-xl font-bold text-espresso-800 mb-2">{t("eshop.title")}</h3>
            <p className="text-gray-600 leading-relaxed mb-5">{t("eshop.text")}</p>
            <div className="mt-auto">
              <a href={getEshopUrl(locale)} target="_blank" rel="noopener noreferrer" className={bannerButton}>
                {t("eshop.cta")} →
              </a>
              <p className="text-sm text-gray-500 mt-4">
                {t("eshop.alsoAt")}{" "}
                {otherShops.map((shop, i) => (
                  <span key={shop.slug}>
                    {i > 0 && ", "}
                    <a
                      href={shop.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-700 font-semibold hover:underline"
                    >
                      {otherShopNames[shop.slug] ?? shop.url}
                    </a>
                  </span>
                ))}
              </p>
            </div>
          </div>
        </section>

        <section className="bg-white rounded-xl shadow-lg overflow-hidden flex flex-col">
          <div className="relative aspect-[16/9] bg-white">
            <Image
              src="/pozicovna/karcher-puzzi-10-1.jpg"
              alt={t("rental.title")}
              fill
              sizes="(min-width: 768px) 560px, 100vw"
              className="object-contain"
            />
          </div>
          <div className="p-6 flex flex-col flex-1">
            <h3 className="text-xl font-bold text-espresso-800 mb-2">{t("rental.title")}</h3>
            <p className="text-gray-600 leading-relaxed mb-5">{t("rental.text")}</p>
            <div className="mt-auto">
              <Link href="/pozicovna" className={bannerButton}>
                {t("rental.cta")} →
              </Link>
            </div>
          </div>
        </section>
      </div>

      <h2 className="text-2xl font-bold text-espresso-800 mb-6">{t("partnersHeading")}</h2>
      <div className={`grid grid-cols-1 gap-6 ${partners.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
        {partners.map((partner) => {
          const cta = `${t(`${partner.key}.cta`)} →`;
          const linkClass =
            "inline-block text-amber-700 font-semibold border border-amber-300 px-4 py-2 rounded-lg hover:bg-amber-50 transition-colors";
          return (
            <section
              key={partner.key}
              className="bg-white rounded-xl shadow-lg p-6 flex flex-col border border-transparent hover:border-amber-200 transition-colors"
            >
              <div className="w-11 h-11 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mb-4">
                {partner.icon}
              </div>
              <h3 className="text-lg font-bold text-espresso-800 mb-2">{t(`${partner.key}.title`)}</h3>
              <p className="text-gray-600 leading-relaxed mb-5">{t(`${partner.key}.text`)}</p>
              {"disclosure" in partner && (
                <p className="text-xs text-gray-500 -mt-2 mb-5 leading-snug">{partner.disclosure}</p>
              )}
              <div className="mt-auto">
                {partner.external ? (
                  <a href={partner.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
                    {cta}
                  </a>
                ) : (
                  <Link href={partner.href} className={linkClass}>
                    {cta}
                  </Link>
                )}
              </div>
            </section>
          );
        })}
      </div>

      <p className="mt-12 text-sm text-gray-500 text-center">
        {t("account.text")}{" "}
        <Link
          href={{ pathname: "/ucet/prihlasenie", query: { next: "/ucet" } }}
          className="text-amber-700 font-semibold hover:underline"
        >
          {t("account.cta")} →
        </Link>
      </p>
    </div>
  );
}
