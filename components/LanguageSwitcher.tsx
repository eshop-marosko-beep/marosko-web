"use client";

import { useEffect, useRef } from "react";
import NextLink from "next/link";
import { useLocale } from "next-intl";
import { getPathname, usePathname } from "@/navigation";
import { routing } from "@/routing";

const LANGUAGE_NAMES: Record<string, string> = {
  sk: "Slovenčina",
  cz: "Čeština",
  en: "English",
  ro: "Română",
};

// Compact dropdown instead of four buttons, to keep the header menu narrow.
// Built on <details>, so the links stay in the HTML (crawlers still see every
// language version) and it opens even before JavaScript loads.
// next-intl's <Link locale="sk"> renders "/sk/..." which then 307-redirects to the
// unprefixed path. Link straight to the final URL instead (no redirect hop for crawlers).
export default function LanguageSwitcher() {
  const pathname = usePathname();
  const locale = useLocale();
  const ref = useRef<HTMLDetailsElement>(null);

  // Close when clicking anywhere outside the dropdown.
  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const el = ref.current;
      if (el?.open && !el.contains(event.target as Node)) el.open = false;
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <details ref={ref} className="relative w-fit">
      <summary
        className="list-none [&::-webkit-details-marker]:hidden cursor-pointer select-none text-sm border px-2.5 py-1 rounded hover:bg-gray-100 flex items-center gap-1"
        aria-label={LANGUAGE_NAMES[locale] ?? locale}
      >
        {locale.toUpperCase()}
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 opacity-60" aria-hidden="true">
          <path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z" />
        </svg>
      </summary>
      <ul className="absolute left-0 xl:left-auto xl:right-0 mt-2 w-40 bg-white border border-amber-100 rounded-lg shadow-lg py-1 z-50">
        {routing.locales.map((loc) => (
          <li key={loc}>
            <NextLink
              href={getPathname({ href: pathname, locale: loc })}
              hrefLang={loc === "cz" ? "cs" : loc}
              onClick={() => {
                if (ref.current) ref.current.open = false;
              }}
              aria-current={loc === locale ? "true" : undefined}
              className={`flex items-center gap-2 px-3 py-2 text-sm hover:bg-amber-50 ${
                loc === locale ? "font-semibold text-amber-700" : "text-gray-800"
              }`}
            >
              <span className="w-6 text-xs font-bold">{loc.toUpperCase()}</span>
              {LANGUAGE_NAMES[loc] ?? loc}
            </NextLink>
          </li>
        ))}
      </ul>
    </details>
  );
}
