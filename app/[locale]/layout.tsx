import "../globals.css";
import { NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import CookieConsent from '@/components/CookieConsent';
import GoogleAnalytics from '@/components/GoogleAnalytics';
import ChatWidget from '@/components/ChatWidget';
import Script from 'next/script';
import ShareButtons from '@/components/ShareButtons';
import { isPreviewDeployment } from '@/lib/rental/preview';
import { routing } from '@/routing';

// Prerender every page for the 4 locales. Without this, pages with no params
// of their own (/, /blog, /galeria, /kontakt, ...) were server-rendered on
// every request, costing Vercel CPU and origin transfer. Pages that read
// cookies, search params or the KV database still render per request.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Only these translation namespaces are sent to the browser. Passing the whole
// messages file (~230 KB per language) embedded it in every page's HTML and
// RSC payload, which made each page ~300 KB and drove up Vercel Fast Origin
// Transfer (Dec 2026). Server components read all messages on the server and
// are not affected. If a "use client" component starts using a new
// namespace via useTranslations(), add it here.
const CLIENT_NAMESPACES = [
  "navigation", // Nav
  "footer", // Footer, FooterPromos
  "cookies", // CookieConsent
  "share", // ShareButtons
  "chat", // ChatWidget
  "contact", // ContactForm
  "home", // ContactForm, ContactSection, Faq, BrandSpotlightTabs
  "rental", // rental forms, BookingCalendar, LogoutButton
  "common",
  "stats",
  "promotions",
] as const;

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  let messages: Record<string, unknown>;
  try {
    messages = (await import(`../../messages/${locale}.json`)).default;
  } catch {
    notFound();
  }
  const clientMessages = Object.fromEntries(
    CLIENT_NAMESPACES.filter((ns) => ns in messages).map((ns) => [ns, messages[ns]])
  );

  return (
    <html lang={locale === "cz" ? "cs" : locale} className="scroll-smooth">
      <body>
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <div className="min-h-screen bg-cream-50">
            {isPreviewDeployment() && (
              <div className="bg-red-700 text-white text-center text-sm py-2 px-4">
                Testovacia verzia webu – zmeny tu sa neukladajú na ostrý web.{" "}
                <a href="https://www.marosko.sk" className="underline font-semibold">Prejsť na www.marosko.sk</a>
              </div>
            )}
            <Nav />

            {/* Hlavný obsah */}
            <main className="container mx-auto p-4 py-12">
              {children}
            </main>

            <ShareButtons />

            <Footer />
            <ChatWidget />
            <CookieConsent />
            <GoogleAnalytics />
          </div>
        </NextIntlClientProvider>
        {/* WebMCP tools for AI agents in the browser (public/webmcp.js). */}
        <Script src="/webmcp.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}