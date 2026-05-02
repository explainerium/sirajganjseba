import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/permissions";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "admins.invite")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: inv } = await supabase
    .from("admin_invitations")
    .select("email, role")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("admin_invitations")
    .delete()
    .eq("id", id);
  if (error) {
    console.error("[invitations DELETE] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await logActivity({
    admin,
    action: "cancel_invite",
    entity_type: "admin_invitation",
    entity_id: id,
    entity_name: inv?.email ?? null,
  });

  return NextResponse.json({ ok: true });
}
