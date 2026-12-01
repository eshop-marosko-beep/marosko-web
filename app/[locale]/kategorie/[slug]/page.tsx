import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/navigation";
import { buildMetadata } from "@/lib/seo";
import { getKategorieArticle, kategorieArticles } from "@/lib/kategorieArticles";
import { routing } from "@/routing";
import { getGalleryCategory } from "@/lib/galleryData";
import { buildBreadcrumbListSchema, buildItemListSchema } from "@/lib/structuredData";
import StructuredData from "@/components/StructuredData";
import ShareButtons from "@/components/ShareButtons";
import ZoomableImage from "@/components/ZoomableImage";
import AlsoInShops from "@/components/AlsoInShops";
import type { Metadata } from "next";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    kategorieArticles.map(({ slug }) => ({ locale, slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = getKategorieArticle(slug);
  if (!article) return {};

  const t = await getTranslations({ locale, namespace: `meta.kategorieDetail.${article.translationKey}` });
  return buildMetadata({
    locale,
    path: `/kategorie/${slug}`,
    title: t("title"),
    description: t("description"),
    ...(article.image ? { image: article.image } : {}),
  });
}

export default async function KategorieDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const article = getKategorieArticle(slug);
  if (!article) notFound();
  setRequestLocale(locale);

  const t = await getTranslations(`kategorieDetail.${article.translationKey}`);
  const tGallery = await getTranslations("gallery");
  const tServices = await getTranslations("services");
  const tNav = await getTranslations("navigation");
  const tCommon = await getTranslations("kategorieSubcategoryDetail.common");
  const tShared = await getTranslations("common");
  const openImageLabel = tShared("openImage");

  const breadcrumbSchema = buildBreadcrumbListSchema(locale, [
    { name: tNav("home"), path: "/" },
    { name: tNav("services"), path: "/kategorie" },
    { name: t("title"), path: `/kategorie/${slug}` },
  ]);
  const subcategoriesWithSlug = article.subcategories.filter(
    (sub): sub is typeof sub & { slug: string } => Boolean(sub.slug)
  );
  const itemListSchema = buildItemListSchema(
    locale,
    subcategoriesWithSlug.map(({ translationKey, slug: subSlug }) => ({
      name: t(`subcategories.${translationKey}.name`),
      path: `/kategorie/${slug}/${subSlug}`,
    }))
  );

  return (
    <div className="py-8 max-w-3xl mx-auto">
      <StructuredData data={breadcrumbSchema} />
      {subcategoriesWithSlug.length > 0 && <StructuredData data={itemListSchema} />}

      <h1 className="text-4xl font-bold text-espresso-800 mb-6">{t("title")}</h1>
      {article.image && (
        <ZoomableImage
          src={article.image}
          alt={t("title")}
          openLabel={openImageLabel}
          className="relative block h-64 md:h-80 rounded-xl overflow-hidden mb-6 bg-cream-100"
          priority
        />
      )}
      <div className="mb-6">
        <ShareButtons variant="compact" url={`/kategorie/${slug}`} title={t("title")} />
      </div>
      <p className="text-gray-600 text-lg leading-relaxed mb-4">{t("lead")}</p>
      <p className="text-gray-600 leading-relaxed mb-10">{t("brands")}</p>

      {article.products && article.products.length > 0 && (
        <>
          <h2 className="text-2xl font-bold text-espresso-800 mb-6">{tCommon("productsTitle")}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
            {article.products.map(({ id, url, image }) => (
              <div key={id} className="flex flex-col">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-white rounded-xl shadow-lg overflow-hidden border border-transparent hover:border-amber-200 hover:shadow-xl transition-all flex flex-col"
              >
                <div className="relative h-32 sm:h-36 bg-cream-100">
                  <Image
                    src={image}
                    alt={t(`products.${id}`)}
                    fill
                    unoptimized
                    className="object-contain p-3 group-hover:scale-105 transition-transform"
                  />
                </div>
                <div className="p-3 text-center">
                  <p className="text-sm font-semibold text-espresso-800">{t(`products.${id}`)}</p>
                </div>
              </a>
              <AlsoInShops eshopUrl={url} locale={locale} compact />
              </div>
            ))}
          </div>
        </>
      )}

      {article.subcategories.length > 0 && (
        <>
          <h2 className="text-2xl font-bold text-espresso-800 mb-6">{t("subcategoriesTitle")}</h2>
          <div className="space-y-6 mb-10">
            {article.subcategories.map(({ translationKey, galleryLinks, image, slug: subSlug }) => (
              <div
                key={translationKey}
                id={subSlug ? undefined : translationKey}
                className="bg-white rounded-xl shadow-lg p-6 sm:flex sm:gap-6 scroll-mt-24"
              >
                {image && (
                  <ZoomableImage
                    src={image}
                    alt={t(`subcategories.${translationKey}.name`)}
                    openLabel={openImageLabel}
                    className="relative block h-40 sm:h-32 sm:w-32 shrink-0 rounded-lg overflow-hidden mb-4 sm:mb-0 bg-cream-100"
                    imageClassName="object-contain p-2"
                  />
                )}
                <div className="min-w-0">
                  <h3 className="text-lg font-bold text-espresso-800 mb-2">
                    {subSlug ? (
                      <Link href={`/kategorie/${slug}/${subSlug}`} className="hover:text-amber-700 hover:underline">
                        {t(`subcategories.${translationKey}.name`)}
                      </Link>
                    ) : (
                      t(`subcategories.${translationKey}.name`)
                    )}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {t(`subcategories.${translationKey}.description`)}
                  </p>
                  {galleryLinks && galleryLinks.length > 0 && (
                    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4">
                      {galleryLinks.map((gallerySlug) => {
                        const category = getGalleryCategory(gallerySlug);
                        if (!category) return null;
                        return (
                          <Link
                            key={gallerySlug}
                            href={`/galeria/${gallerySlug}`}
                            className="text-amber-700 font-semibold hover:underline text-sm"
                          >
                            {tGallery(`${category.translationKey}.title`)} →
                          </Link>
                        );
                      })}
                    </div>
                  )}
                  <div className="mt-4">
                    <ShareButtons
                      variant="compact"
                      url={subSlug ? `/kategorie/${slug}/${subSlug}` : `/kategorie/${slug}#${translationKey}`}
                      title={t(`subcategories.${translationKey}.name`)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <a
        href={article.eshopUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-700 transition-colors"
      >
        {tServices("cta")} →
      </a>
    </div>
  );
}
