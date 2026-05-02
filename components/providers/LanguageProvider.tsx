"use client";

import { createContext, useCallback, useMemo, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  isLocale,
  type Locale,
} from "@/lib/i18n/config";
import { translations, type Dictionary } from "@/lib/i18n/translations";

export type TranslateParams = Record<string, string | number>;
export type TranslateFn = (key: string, params?: TranslateParams) => string;

export type LanguageContextValue = {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: TranslateFn;
};

export const LanguageContext = createContext<LanguageContextValue | null>(null);

function resolveKey(dict: Dictionary, key: string): string | undefined {
  const parts = key.split(".");
  let cur: unknown = dict;
  for (const part of parts) {
    if (cur && typeof cur === "object" && part in (cur as object)) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof cur === "string" ? cur : undefined;
}

function interpolate(template: string, params?: TranslateParams): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (m, n) => {
    const v = params[n];
    return v === undefined || v === null ? m : String(v);
  });
}

function writeCookie(locale: Locale) {
  if (typeof document === "undefined") return;
  document.cookie = `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${LOCALE_COOKIE_MAX_AGE}; SameSite=Lax`;
  try {
    localStorage.setItem(LOCALE_COOKIE, locale);
  } catch {
    // ignore
  }
}

type Props = {
  initialLocale?: Locale;
  children: ReactNode;
};

export function LanguageProvider({ initialLocale, children }: Props) {
  const router = useRouter();
  const locale: Locale = isLocale(initialLocale)
    ? initialLocale
    : DEFAULT_LOCALE;

  const setLocale = useCallback(
    (next: Locale) => {
      if (!isLocale(next) || next === locale) return;
      writeCookie(next);
      router.refresh();
    },
    [locale, router],
  );

  const t = useMemo<TranslateFn>(() => {
    const primary = translations[locale] as Dictionary;
    const fallback = translations[DEFAULT_LOCALE] as Dictionary;
    return (key, params) => {
      const hit = resolveKey(primary, key) ?? resolveKey(fallback, key);
      if (hit === undefined) return key;
      return interpolate(hit, params);
    };
  }, [locale]);

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
