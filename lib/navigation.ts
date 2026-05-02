import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/utils/supabase/public";

export type MenuLocation = "header" | "footer" | "mobile_bottom" | "sidebar";

export type NavigationItemRow = {
  id: number;
  menu_id: number;
  parent_id: number | null;
  label_bn: string;
  label_en: string | null;
  url: string;
  icon: string | null;
  open_in_new_tab: boolean;
  is_visible: boolean;
  display_order: number;
  required_role: string | null;
};

export type NavigationMenuRow = {
  id: number;
  menu_key: string;
  name_bn: string;
  name_en: string | null;
  location: MenuLocation;
  is_active: boolean;
};

export const NAVIGATION_CACHE_TAG = "navigation";

const fetchMenuItems = unstable_cache(
  async (menuKey: string): Promise<NavigationItemRow[]> => {
    const supabase = createPublicClient();
    const { data: menu } = await supabase
      .from("navigation_menus")
      .select("id, is_active")
      .eq("menu_key", menuKey)
      .maybeSingle<{ id: number; is_active: boolean }>();
    if (!menu || !menu.is_active) return [];
    const { data: items } = await supabase
      .from("navigation_items")
      .select(
        "id, menu_id, parent_id, label_bn, label_en, url, icon, open_in_new_tab, is_visible, display_order, required_role",
      )
      .eq("menu_id", menu.id)
      .eq("is_visible", true)
      .order("display_order", { ascending: true })
      .returns<NavigationItemRow[]>();
    return items ?? [];
  },
  ["nav-menu-items"],
  { revalidate: 60, tags: [NAVIGATION_CACHE_TAG] },
);

export async function getMenuItems(
  menuKey: string,
): Promise<NavigationItemRow[]> {
  return fetchMenuItems(menuKey);
}
