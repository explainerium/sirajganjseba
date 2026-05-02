import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";
import { hasPermission, isAdminRole } from "@/lib/permissions";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "admins.manage")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (id === admin.id) {
    return NextResponse.json(
      { error: "নিজের অ্যাকাউন্ট এখানে পরিবর্তন করা যাবে না" },
      { status: 400 },
    );
  }

  const body = await req.json().catch(() => null);
  const patch: Record<string, unknown> = {};
  if (typeof body?.is_active === "boolean") patch.is_active = body.is_active;
  if (typeof body?.role === "string") {
    if (!isAdminRole(body.role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }
    if (body.role === "super_admin" && admin.role !== "super_admin") {
      return NextResponse.json(
        { error: "Only super_admin can assign super_admin" },
        { status: 403 },
      );
    }
    patch.role = body.role;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: before } = await supabase
    .from("admin_users")
    .select("email, role, is_active")
    .eq("id", id)
    .maybeSingle();

  const { data: updated, error } = await supabase
    .from("admin_users")
    .update(patch)
    .eq("id", id)
    .select("id, email, role, is_active")
    .maybeSingle();

  if (error) {
    console.error("[team PATCH] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let action: "role_change" | "activate" | "deactivate" = "role_change";
  if ("is_active" in patch && !("role" in patch)) {
    action = patch.is_active ? "activate" : "deactivate";
  }

  await logActivity({
    admin,
    action,
    entity_type: "admin_user",
    entity_id: id,
    entity_name: updated.email,
    changes: { before, after: { ...before, ...patch } },
  });

  return NextResponse.json({ ok: true, admin: updated });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "admins.delete")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (id === admin.id) {
    return NextResponse.json(
      { error: "নিজেকে ডিলিট করা যাবে না" },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: row } = await supabase
    .from("admin_users")
    .select("email, role")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("admin_users").delete().eq("id", id);
  if (error) {
    console.error("[team DELETE] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logActivity({
    admin,
    action: "delete",
    entity_type: "admin_user",
    entity_id: id,
    entity_name: row?.email ?? null,
    changes: { removed: row },
  });

  return NextResponse.json({ ok: true });
}
