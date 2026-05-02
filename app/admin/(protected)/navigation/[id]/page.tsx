import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { MenuEditor, type MenuDTO, type MenuItemDTO } from "@/components/admin/MenuEditor";

type Params = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export default async function EditMenuPage({ params }: Params) {
  await requirePermission("navigation.manage");
  const { id } = await params;
  const menuId = Number(id);
  if (!Number.isFinite(menuId)) notFound();

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [menuRes, itemsRes] = await Promise.all([
    supabase
      .from("navigation_menus")
      .select("id, menu_key, name_bn, name_en, location, is_active")
      .eq("id", menuId)
      .maybeSingle<MenuDTO>(),
    supabase
      .from("navigation_items")
      .select(
        "id, menu_id, parent_id, label_bn, label_en, url, icon, open_in_new_tab, is_visible, display_order, required_role",
      )
      .eq("menu_id", menuId)
      .order("display_order", { ascending: true })
      .returns<MenuItemDTO[]>(),
  ]);

  const menu = menuRes.data;
  if (!menu) notFound();

  return (
    <div className="px-4 md:px-8 py-6">
      <div className="mb-6">
        <Link
          href="/admin/navigation"
          className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-primary mb-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          সব মেনু
        </Link>
        <h1 className="font-display text-3xl font-bold text-ink">
          {menu.name_bn}
        </h1>
        <p className="mt-1 text-ink-muted text-sm">
          কী: <span className="font-mono">{menu.menu_key}</span> · অবস্থান:{" "}
          {menu.location}
        </p>
      </div>
      <MenuEditor menu={menu} initialItems={itemsRes.data ?? []} />
    </div>
  );
}
