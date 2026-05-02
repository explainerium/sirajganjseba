import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/utils/supabase/public";

export type SettingType =
  | "text"
  | "number"
  | "boolean"
  | "json"
  | "array"
  | "image_url";

export type SettingRow = {
  id: number;
  setting_key: string;
  setting_value: unknown;
  setting_type: SettingType;
  category: string;
  label_bn: string;
  label_en: string | null;
  description_bn: string | null;
  is_public: boolean;
  display_order: number;
  updated_by: string | null;
  updated_at: string;
};

export const SETTINGS_CACHE_TAG = "site_settings";

const fetchPublicSettings = unstable_cache(
  async (): Promise<Record<string, unknown>> => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("site_settings")
      .select("setting_key, setting_value")
      .eq("is_public", true);
    const map: Record<string, unknown> = {};
    (data ?? []).forEach((r) => {
      map[r.setting_key as string] = r.setting_value;
    });
    return map;
  },
  ["public-settings"],
  { revalidate: 60, tags: [SETTINGS_CACHE_TAG] },
);

export async function getPublicSettings(): Promise<Record<string, unknown>> {
  return fetchPublicSettings();
}

export async function getSetting<T = unknown>(
  key: string,
): Promise<T | undefined> {
  const all = await fetchPublicSettings();
  return all[key] as T | undefined;
}

export async function getSettingString(
  key: string,
  fallback = "",
): Promise<string> {
  const v = await getSetting<unknown>(key);
  return typeof v === "string" ? v : fallback;
}

export async function getSettingBool(
  key: string,
  fallback = false,
): Promise<boolean> {
  const v = await getSetting<unknown>(key);
  return typeof v === "boolean" ? v : fallback;
}
