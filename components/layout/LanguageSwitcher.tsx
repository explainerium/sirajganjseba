"use client";

import { useLocale } from "@/lib/i18n/hooks";
import { LOCALES, type Locale } from "@/lib/i18n/config";

const SHORT_LABEL: Record<Locale, string> = {
  bn: "বাং",
  en: "EN",
};

const ARIA_LABEL: Record<Locale, string> = {
  bn: "ভাষা পরিবর্তন করুন",
  en: "Change language",
};

export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useLocale();

  return (
    <div
      role="group"
      aria-label={ARIA_LABEL[locale]}
      className={[
        "inline-flex items-center rounded-full border border-border bg-surface p-0.5 text-sm font-medium shadow-sm",
        className ?? "",
      ].join(" ")}
    >
      {LOCALES.map((l) => {
        const active = l === locale;
        return (
          <button
            key={l}
            type="button"
            onClick={() => setLocale(l)}
            aria-pressed={active}
            className={[
              "min-w-[40px] px-3 py-1.5 rounded-full transition-colors leading-none",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
              active
                ? "bg-primary text-white shadow-sm"
                : "text-ink-muted hover:text-ink hover:bg-neutral-100",
            ].join(" ")}
          >
            {SHORT_LABEL[l]}
          </button>
        );
      })}
    </div>
  );
}
