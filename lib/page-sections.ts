import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/utils/supabase/public";

export type PageSectionRow = {
  id: number;
  page_key: string;
  section_key: string;
  section_label_bn: string;
  section_label_en: string | null;
  is_visible: boolean;
  display_order: number;
  custom_settings: Record<string, unknown> | null;
};

export const PAGE_SECTIONS_CACHE_TAG = "page_sections";

const fetchPageSections = unstable_cache(
  async (pageKey: string): Promise<PageSectionRow[]> => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("page_sections")
      .select(
        "id, page_key, section_key, section_label_bn, section_label_en, is_visible, display_order, custom_settings",
      )
      .eq("page_key", pageKey)
      .eq("is_visible", true)
      .order("display_order", { ascending: true })
      .returns<PageSectionRow[]>();
    return data ?? [];
  },
  ["page-sections"],
  { revalidate: 60, tags: [PAGE_SECTIONS_CACHE_TAG] },
);

export async function getVisibleSections(
  pageKey: string,
): Promise<PageSectionRow[]> {
  return fetchPageSections(pageKey);
}
