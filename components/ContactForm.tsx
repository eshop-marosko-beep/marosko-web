"use client";

import { useLocale, useTranslations } from "next-intl";
import { FormEvent, useState } from "react";
import { getEshopUrl } from "@/lib/eshopUrl";

type Status = "idle" | "sending" | "success" | "error";

/** WebMCP attributes (toolname, tooldescription, toolparamdescription) are not
 * in React's DOM types yet; React passes them to the element as they are. */
function webmcp(attributes: Record<string, string>): Record<string, string> {
  return attributes;
}

export default function ContactForm({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const t = useTranslations("home.contactCta");
  const tContact = useTranslations("contact");
  const locale = useLocale();
  const eshopUrl = getEshopUrl(locale);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");

  // Values are read from the form itself (not React state), so a form an AI
  // agent filled in through WebMCP is sent exactly as the visitor sees it.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const field = (key: string) => String(data.get(key) ?? "");
    const [name, email, phone, message] = ["name", "email", "phone", "message"].map(field);
    setStatus("sending");
    setErrorMessage("");

    const sending = (async (): Promise<{ sent: boolean; error?: string }> => {
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, phone, message, subject: title, locale }),
        });
        const result = await res.json();

        if (!res.ok || !result.success) {
          const error = typeof result.error === "string" ? result.error : t("errorMessage");
          setErrorMessage(error);
          setStatus("error");
          return { sent: false, error };
        }

        setStatus("success");
        return { sent: true };
      } catch {
        setErrorMessage(t("errorMessage"));
        setStatus("error");
        return { sent: false, error: t("errorMessage") };
      }
    })();

    // When the visitor sends a form an AI agent filled in, tell the agent how
    // it went (WebMCP). respondWith must be called during the event.
    const submit = e.nativeEvent as SubmitEvent & {
      agentInvoked?: boolean;
      respondWith?: (result: Promise<unknown>) => void;
    };
    if (submit.agentInvoked && typeof submit.respondWith === "function") {
      submit.respondWith(sending.then((result) => (result.sent ? { sent: true, message: t("successMessage") } : result)));
    }
    // Cleared only after the agent has its answer: resetting the form while
    // the agent waits would cancel its call.
    sending.then((result) => {
      if (result.sent) setTimeout(() => form.reset(), 0);
    });
  };

  return (
    <section className="py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-espresso-800 mb-4">
          {title}
        </h2>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">{subtitle}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl mx-auto">
        {/* Declarative WebMCP: AI agents in the browser may fill this form in,
            but without toolautosubmit only the visitor can send it. */}
        <form
          onSubmit={handleSubmit}
          {...webmcp({ toolname: "contact_form", tooldescription: t("webmcpDescription") })}
          className="bg-white rounded-xl shadow-lg p-6 md:p-8 space-y-4"
        >
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {t("nameLabel")}
            </label>
            <input
              type="text"
              required
              name="name"
              {...webmcp({ toolparamdescription: t("nameLabel") })}
              placeholder={t("namePlaceholder")}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {t("emailLabel")}
            </label>
            <input
              type="email"
              required
              name="email"
              {...webmcp({ toolparamdescription: t("emailLabel") })}
              placeholder={t("emailPlaceholder")}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {t("phoneLabel")}
            </label>
            <input
              type="tel"
              name="phone"
              {...webmcp({ toolparamdescription: t("phoneLabel") })}
              placeholder={t("phonePlaceholder")}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {t("messageLabel")}
            </label>
            <textarea
              required
              rows={4}
              name="message"
              {...webmcp({ toolparamdescription: t("webmcpMessage") })}
              placeholder={t("messagePlaceholder")}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
          <button
            type="submit"
            disabled={status === "sending"}
            className="w-full bg-amber-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-amber-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {status === "sending" ? t("sending") : t("submit")}
          </button>
          {status === "success" && (
            <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-2">
              {t("successMessage")}
            </p>
          )}
          {status === "error" && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2">
              {errorMessage || t("errorMessage")}
            </p>
          )}
          <p className="text-xs text-gray-400">{t("note")}</p>
        </form>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 md:p-8 space-y-4 text-gray-700 h-fit">
          <p>📍 {tContact("address")}</p>
          <p>📞 {tContact("phoneProducts")}</p>
          <p>📦 {tContact("phoneShipping")}</p>
          <p>✉️ {tContact("email")}</p>
          <p className="pt-2">
            🛒{" "}
            <a
              href={eshopUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber-700 font-bold hover:underline"
            >
              {tContact("eshop")}
            </a>
          </p>
          <div className="rounded-lg overflow-hidden border border-amber-200">
            <iframe
              title={tContact("mapTitle")}
              src="https://www.google.com/maps?q=48.825509,17.188902&z=15&output=embed"
              width="100%"
              height="220"
              style={{ border: 0, pointerEvents: "none" }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <a
            href="https://www.google.com/maps?cid=3771718462339881731"
            target="_blank"
            rel="noopener noreferrer"
            className="block text-center text-amber-700 font-semibold hover:underline"
          >
            {tContact("openInMaps")} →
          </a>
        </div>
      </div>
    </section>
  );
}
