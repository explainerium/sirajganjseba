import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";
import { hasPermission, isAdminRole } from "@/lib/permissions";

export async function POST(req: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  if (!hasPermission(admin.role, "admins.invite")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const role = body?.role;
  const message = typeof body?.message === "string" ? body.message : null;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }
  if (!isAdminRole(role)) {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }
  if (role === "super_admin" && admin.role !== "super_admin") {
    return NextResponse.json(
      { error: "Only super_admin can invite super_admin" },
      { status: 403 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Reject if email is already an active admin
  const { data: existing } = await supabase
    .from("admin_users")
    .select("id")
    .eq("email", email)
    .maybeSingle();
  if (existing) {
    return NextResponse.json(
      { error: "এই ইমেইলটি ইতিমধ্যে অ্যাডমিন হিসেবে যুক্ত আছে" },
      { status: 409 },
    );
  }

  const { data: invitation, error } = await supabase
    .from("admin_invitations")
    .insert({
      email,
      role,
      message,
      invited_by: admin.id,
    })
    .select("id, invitation_token")
    .single();

  if (error || !invitation) {
    console.error("[invite] insert error:", error);
    return NextResponse.json(
      { error: error?.message ?? "Could not create invitation" },
      { status: 500 },
    );
  }

  const origin = req.nextUrl.origin;
  const link = `${origin}/admin/accept-invite?token=${invitation.invitation_token}`;

  await logActivity({
    admin,
    action: "invite",
    entity_type: "admin_invitation",
    entity_id: invitation.id,
    entity_name: email,
    changes: { role },
  });

  return NextResponse.json({
    id: invitation.id,
    link,
  });
}
