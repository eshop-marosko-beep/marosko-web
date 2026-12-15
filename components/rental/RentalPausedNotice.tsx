import { getTranslations } from "next-intl/server";

/** Shown on the rental and registration pages while the rental is paused. */
export default async function RentalPausedNotice({ className = "mb-10" }: { className?: string }) {
  const t = await getTranslations("rental.paused");
  return (
    <div role="status" className={`bg-amber-50 border-2 border-amber-300 rounded-xl p-6 ${className}`}>
      <p className="text-lg font-bold text-espresso-800 mb-2">{t("title")}</p>
      <p className="text-gray-700 leading-relaxed">{t("text")}</p>
    </div>
  );
}
