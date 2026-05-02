import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";

export async function PATCH(req: NextRequest) {
  const admin = await getAdminUser();
  if (!admin)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const patch: Record<string, unknown> = {};
  if (typeof body?.full_name === "string") {
    patch.full_name = body.full_name.trim() || null;
  }
  if (typeof body?.phone === "string") {
    patch.phone = body.phone.trim() || null;
  }
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data, error } = await supabase
    .from("admin_users")
    .update(patch)
    .eq("id", admin.id)
    .select("id, email, full_name, phone, role")
    .maybeSingle();

  if (error) {
    console.error("[profile PATCH] error:", error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logActivity({
    admin,
    action: "update",
    entity_type: "admin_user",
    entity_id: admin.id,
    entity_name: admin.email,
    changes: { self_edit: patch },
  });

  return NextResponse.json({ ok: true, admin: data });
}
