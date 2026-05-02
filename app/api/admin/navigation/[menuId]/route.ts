import { cookies } from "next/headers";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/permissions";
import { NAVIGATION_CACHE_TAG } from "@/lib/navigation";

type Params = { params: Promise<{ menuId: string }> };

type IncomingItem = {
  id: number | null;
  label_bn: string;
  label_en: string | null;
  url: string;
  icon: string | null;
  open_in_new_tab: boolean;
  is_visible: boolean;
  display_order: number;
  required_role: string | null;
};

export async function PATCH(req: NextRequest, { params }: Params) {
  const { menuId: rawId } = await params;
  const menuId = Number(rawId);
  if (!Number.isFinite(menuId)) {
    return NextResponse.json({ error: "Invalid menu id" }, { status: 400 });
  }

  const admin = await getAdminUser();
  if (!admin)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "navigation.manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const menuUpdate = body?.menu as { name_bn?: string; is_active?: boolean } | undefined;
  const incoming = body?.items as IncomingItem[] | undefined;
  if (!Array.isArray(incoming)) {
    return NextResponse.json({ error: "items array আবশ্যক" }, { status: 400 });
  }

  for (const it of incoming) {
    if (!it.label_bn?.trim() || !it.url?.trim()) {
      return NextResponse.json(
        { error: "প্রতিটি আইটেমের label_bn ও url আবশ্যক" },
        { status: 400 },
      );
    }
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: menuRow, error: menuFetchErr } = await supabase
    .from("navigation_menus")
    .select("id, name_bn, is_active")
    .eq("id", menuId)
    .maybeSingle();
  if (menuFetchErr || !menuRow) {
    return NextResponse.json({ error: "Menu not found" }, { status: 404 });
  }

  if (menuUpdate) {
    const patch: Record<string, unknown> = {};
    if (typeof menuUpdate.name_bn === "string") patch.name_bn = menuUpdate.name_bn;
    if (typeof menuUpdate.is_active === "boolean") patch.is_active = menuUpdate.is_active;
    if (Object.keys(patch).length > 0) {
      const { error } = await supabase
        .from("navigation_menus")
        .update(patch)
        .eq("id", menuId);
      if (error) {
        console.error("[nav PATCH] menu update error:", error);
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }
  }

  const { data: existing } = await supabase
    .from("navigation_items")
    .select("id")
    .eq("menu_id", menuId);
  const existingIds = new Set<number>((existing ?? []).map((r) => r.id as number));
  const keepIds = new Set<number>();
  incoming.forEach((it) => {
    if (it.id != null) keepIds.add(it.id);
  });

  const toDelete = Array.from(existingIds).filter((id) => !keepIds.has(id));
  if (toDelete.length > 0) {
    const { error } = await supabase
      .from("navigation_items")
      .delete()
      .in("id", toDelete);
    if (error) {
      console.error("[nav PATCH] delete error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }

  for (const it of incoming) {
    const payload = {
      menu_id: menuId,
      label_bn: it.label_bn.trim(),
      label_en: it.label_en?.trim() || null,
      url: it.url.trim(),
      icon: it.icon?.trim() || null,
      open_in_new_tab: !!it.open_in_new_tab,
      is_visible: !!it.is_visible,
      display_order: it.display_order,
      required_role: it.required_role,
    };
    if (it.id == null) {
      const { error } = await supabase.from("navigation_items").insert(payload);
      if (error) {
        console.error("[nav PATCH] insert error:", error);
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    } else {
      const { error } = await supabase
        .from("navigation_items")
        .update(payload)
        .eq("id", it.id);
      if (error) {
        console.error("[nav PATCH] update error:", error);
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }
  }

  await logActivity({
    admin,
    action: "update",
    entity_type: "navigation_menu",
    entity_id: String(menuId),
    entity_name: (menuRow.name_bn as string) ?? null,
    changes: { items_count: incoming.length, deleted: toDelete.length },
  });

  revalidateTag(NAVIGATION_CACHE_TAG, { expire: 0 });

  return NextResponse.json({ ok: true, items: incoming.length });
}
