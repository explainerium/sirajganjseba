import { cookies } from "next/headers";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/permissions";
import { PAGE_SECTIONS_CACHE_TAG } from "@/lib/page-sections";

type Params = { params: Promise<{ page: string }> };

type IncomingSection = {
  id: number;
  section_key: string;
  is_visible: boolean;
  display_order: number;
};

export async function PATCH(req: NextRequest, { params }: Params) {
  const { page } = await params;

  const admin = await getAdminUser();
  if (!admin)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "pages.manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const incoming = body?.sections as IncomingSection[] | undefined;
  if (!Array.isArray(incoming) || incoming.length === 0) {
    return NextResponse.json(
      { error: "sections array আবশ্যক" },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Verify all rows belong to this page (defense-in-depth)
  const ids = incoming.map((s) => s.id);
  const { data: existing } = await supabase
    .from("page_sections")
    .select("id, page_key")
    .in("id", ids);
  for (const r of existing ?? []) {
    if (r.page_key !== page) {
      return NextResponse.json(
        { error: `section ${r.id} does not belong to page ${page}` },
        { status: 400 },
      );
    }
  }

  for (const s of incoming) {
    const { error } = await supabase
      .from("page_sections")
      .update({
        is_visible: !!s.is_visible,
        display_order: s.display_order,
        updated_by: admin.id,
      })
      .eq("id", s.id)
      .eq("page_key", page);
    if (error) {
      console.error("[pages PATCH] update error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }

  await logActivity({
    admin,
    action: "update",
    entity_type: "page_sections",
    entity_id: page,
    entity_name: page,
    changes: { sections: incoming.length },
  });

  revalidateTag(PAGE_SECTIONS_CACHE_TAG, { expire: 0 });

  return NextResponse.json({ ok: true, updated: incoming.length });
}
