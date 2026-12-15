import { getTranslations } from "next-intl/server";
import { getHeurekaReviews } from "@/lib/heurekaReviews";
import ReviewsCarousel from "./ReviewsCarousel";

export default async function Testimonials({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "home.testimonials" });
  const heurekaReviews = await getHeurekaReviews(locale);
  // Only real, verified reviews from Heureka are shown. Without them (no API
  // key, Heureka down, no qualifying reviews) the section is left out.
  if (!heurekaReviews) return null;

  return (
    <section id="referencie" className="py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-espresso-800 mb-4">{t("title")}</h2>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">{t("subtitle")}</p>
      </div>
      <ReviewsCarousel
        reviews={heurekaReviews.map((review) => ({
          ...review,
          ratingLabel: t("ratingLabel", { rating: review.rating }),
        }))}
        anonymousLabel={t("anonymous")}
        badgeLabel={t("verifiedBadge")}
        prevLabel={t("prevReviews")}
        nextLabel={t("nextReviews")}
      />
      <p className="text-center text-sm text-gray-400 mt-8">{t("sourceNote")}</p>
    </section>
  );
}
