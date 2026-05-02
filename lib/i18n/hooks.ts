"use client";

import { useContext } from "react";
import {
  LanguageContext,
  type LanguageContextValue,
  type TranslateFn,
} from "@/components/providers/LanguageProvider";

export function useLocale(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LanguageProvider");
  }
  return ctx;
}

export function useT(): TranslateFn {
  return useLocale().t;
}
