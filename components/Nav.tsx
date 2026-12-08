"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/navigation";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { getEshopUrl } from "@/lib/eshopUrl";

export default function Nav() {
  const t = useTranslations("navigation");
  const locale = useLocale();
  const eshopUrl = getEshopUrl(locale);
  const [open, setOpen] = useState(false);

  // Blog, guides and gallery are grouped under one "Inšpirácia" dropdown to
  // keep the header short. `inspiration` marks where the group sits.
  const inspirationLinks = [
    { href: "/blog", label: t("blog") },
    { href: "/navody", label: t("videos") },
    { href: "/galeria", label: t("gallery") },
  ];
  const links = [
    { href: "/", label: t("home") },
    { href: "/o-nas", label: t("about") },
    { href: "/kategorie", label: t("services") },
    { href: "/znacky", label: t("brands") },
    { href: "inspiration", label: t("inspiration") },
    { href: "/sluzby", label: t("shops") },
    { href: "/kontakt", label: t("contact") },
  ];

  return (
    <nav className="bg-white shadow-lg p-4 border-b-2 border-amber-100">
      <div className="container mx-auto flex justify-between items-center">
        <Link href="/" className="flex shrink-0 items-center hover:opacity-80 transition-opacity">
          <Image
            src="/brand/marian-logo.webp"
            alt="Marián s.r.o."
            width={220}
            height={70}
            priority
            unoptimized
            className="h-12 w-auto md:h-14"
          />
        </Link>

        <div className="hidden xl:flex items-center space-x-3 2xl:space-x-5">
          {links.map((link) =>
            link.href === "inspiration" ? (
              <NavDropdown key={link.href} label={link.label} items={inspirationLinks} />
            ) : (
              <Link key={link.href} href={link.href} className="whitespace-nowrap hover:text-amber-700">
                {link.label}
              </Link>
            )
          )}
          <Link
            href="/akcie"
            title={t("promotions")}
            className="whitespace-nowrap font-semibold text-amber-700 border border-amber-300 px-3 py-1.5 rounded-lg hover:bg-amber-50 transition-colors"
          >
            {/* Icon only on wide screens: at ~1280px the RO menu is otherwise too wide. */}
            <span className="hidden 2xl:inline">🏷️ </span>
            {t("promotionsShort")}
          </Link>
          <a
            href={eshopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors"
          >
            🛒 E-shop
          </a>
          <LanguageSwitcher />
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Zavrieť menu" : "Otvoriť menu"}
          aria-expanded={open}
          className="xl:hidden p-2 -mr-2 text-espresso-800"
        >
          {open ? (
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div className="xl:hidden container mx-auto mt-4 flex flex-col space-y-3 pb-2">
          {links.map((link) =>
            link.href === "inspiration" ? (
              <div key={link.href}>
                <span className="text-gray-500">{link.label}</span>
                <div className="mt-2 ml-4 flex flex-col space-y-3 border-l-2 border-amber-100 pl-3">
                  {inspirationLinks.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="hover:text-amber-700"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="hover:text-amber-700"
              >
                {link.label}
              </Link>
            )
          )}
          <Link
            href="/akcie"
            onClick={() => setOpen(false)}
            className="font-semibold text-amber-700 border border-amber-300 px-4 py-2 rounded-lg hover:bg-amber-50 transition-colors text-center"
          >
            🏷️ {t("promotions")}
          </Link>
          <a
            href={eshopUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors text-center"
          >
            🛒 E-shop
          </a>
          <LanguageSwitcher />
        </div>
      )}
    </nav>
  );
}

/** Desktop submenu. Built on <details> so the links stay in the HTML for
 * crawlers and it works before JavaScript loads; closes on outside click and
 * after choosing an item. */
function NavDropdown({ label, items }: { label: string; items: { href: string; label: string }[] }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      const el = ref.current;
      if (el?.open && !el.contains(event.target as Node)) el.open = false;
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <details ref={ref} className="relative">
      <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer select-none whitespace-nowrap hover:text-amber-700 flex items-center gap-1">
        {label}
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 opacity-60" aria-hidden="true">
          <path d="M5.3 7.3a1 1 0 011.4 0L10 10.6l3.3-3.3a1 1 0 111.4 1.4l-4 4a1 1 0 01-1.4 0l-4-4a1 1 0 010-1.4z" />
        </svg>
      </summary>
      <ul className="absolute left-0 mt-3 w-48 bg-white border border-amber-100 rounded-lg shadow-lg py-1 z-50">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={() => {
                if (ref.current) ref.current.open = false;
              }}
              className="block px-4 py-2 hover:bg-amber-50 hover:text-amber-700"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
