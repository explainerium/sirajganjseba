import "server-only";
import { cookies } from "next/headers";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isLocale,
  type Locale,
} from "./config";
import { translations, type Dictionary } from "./translations";

export type TranslateParams = Record<string, string | number>;

export type TranslateFn = (key: string, params?: TranslateParams) => string;

export async function getLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(LOCALE_COOKIE)?.value;
  return isLocale(raw) ? raw : DEFAULT_LOCALE;
}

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
  return template.replace(/\{(\w+)\}/g, (match, name) => {
    const v = params[name];
    return v === undefined || v === null ? match : String(v);
  });
}

export function makeTranslator(locale: Locale): TranslateFn {
  const primary = translations[locale] as Dictionary;
  const fallback = translations[DEFAULT_LOCALE] as Dictionary;
  return (key, params) => {
    const hit = resolveKey(primary, key) ?? resolveKey(fallback, key);
    if (hit === undefined) return key;
    return interpolate(hit, params);
  };
}

export async function getT(): Promise<TranslateFn> {
  const locale = await getLocale();
  return makeTranslator(locale);
}

export async function getLocaleAndT(): Promise<{
  locale: Locale;
  t: TranslateFn;
}> {
  const locale = await getLocale();
  return { locale, t: makeTranslator(locale) };
}
