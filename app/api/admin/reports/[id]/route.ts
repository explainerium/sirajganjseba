import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/permissions";

type Params = { params: Promise<{ id: string }> };

const VALID_STATUSES = ["pending", "verified", "resolved", "rejected"] as const;
type ValidStatus = (typeof VALID_STATUSES)[number];

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const admin = await getAdminUser();
  if (!admin)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "reports.resolve")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const status =
    typeof body?.status === "string" && (VALID_STATUSES as readonly string[]).includes(body.status)
      ? (body.status as ValidStatus)
      : null;
  if (!status) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }
  const admin_notes = typeof body?.admin_notes === "string" ? body.admin_notes : null;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const patch: Record<string, unknown> = { status, admin_notes };
  if (status === "resolved" || status === "rejected") {
    patch.resolved_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("user_reports")
    .update(patch)
    .eq("id", id)
    .select("id, entity_type, entity_id")
    .maybeSingle();

  if (error) {
    console.error("[reports PATCH] error:", error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const actionMap = {
    pending: "update",
    verified: "report_verify",
    resolved: "report_resolve",
    rejected: "report_reject",
  } as const;

  await logActivity({
    admin,
    action: actionMap[status],
    entity_type: "user_report",
    entity_id: id,
    entity_name: `${data.entity_type} ${data.entity_id}`,
    changes: { status, admin_notes },
  });

  return NextResponse.json({ ok: true });
}
