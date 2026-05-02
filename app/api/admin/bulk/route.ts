import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";
import { hasPermission, type Permission } from "@/lib/permissions";

const ENTITY_TABLES: Record<string, string> = {
  doctor: "doctors",
  hospital: "hospitals",
  gov_office: "government_offices",
  utility: "utility_services",
  ambulance: "ambulance_services",
  blood_bank: "blood_banks",
};

const ACTIONS = [
  "activate",
  "deactivate",
  "verify",
  "unverify",
  "delete",
  "restore",
] as const;

type Action = (typeof ACTIONS)[number];

const ACTION_PERMISSION: Record<Action, Permission> = {
  activate: "entities.update",
  deactivate: "entities.update",
  verify: "entities.verify",
  unverify: "entities.verify",
  delete: "entities.delete",
  restore: "entities.restore",
};

function isUuid(v: unknown): v is string {
  return (
    typeof v === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
  );
}

export async function POST(req: NextRequest) {
  const admin = await getAdminUser();
  if (!admin)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "bulk.actions")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const entity_type = body?.entity_type as string | undefined;
  const entity_ids = body?.entity_ids as string[] | undefined;
  const action = body?.action as Action | undefined;

  if (!entity_type || !ENTITY_TABLES[entity_type]) {
    return NextResponse.json({ error: "Invalid entity_type" }, { status: 400 });
  }
  if (!action || !ACTIONS.includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }
  if (!Array.isArray(entity_ids) || entity_ids.length === 0) {
    return NextResponse.json(
      { error: "entity_ids array আবশ্যক" },
      { status: 400 },
    );
  }
  if (!entity_ids.every(isUuid)) {
    return NextResponse.json({ error: "Invalid entity id" }, { status: 400 });
  }
  if (entity_ids.length > 200) {
    return NextResponse.json(
      { error: "Maximum 200 items per bulk operation" },
      { status: 400 },
    );
  }
  if (!hasPermission(admin.role, ACTION_PERMISSION[action])) {
    return NextResponse.json(
      { error: `${action} করার অনুমতি নেই` },
      { status: 403 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const table = ENTITY_TABLES[entity_type];

  let affected = 0;

  if (action === "delete") {
    const { error, count } = await supabase
      .from(table)
      .delete({ count: "exact" })
      .in("id", entity_ids);
    if (error) {
      console.error("[bulk DELETE] error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    affected = count ?? 0;
  } else {
    const patch: Record<string, unknown> = {};
    if (action === "activate" || action === "restore") patch.status = "active";
    if (action === "deactivate") patch.status = "inactive";
    if (action === "verify") {
      patch.is_verified = true;
      patch.verification_date = new Date().toISOString();
    }
    if (action === "unverify") patch.is_verified = false;

    const { error, count } = await supabase
      .from(table)
      .update(patch, { count: "exact" })
      .in("id", entity_ids);
    if (error) {
      console.error("[bulk UPDATE] error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    affected = count ?? 0;
  }

  await logActivity({
    admin,
    action:
      action === "activate" || action === "restore"
        ? "activate"
        : action === "deactivate"
          ? "deactivate"
          : action === "verify"
            ? "verify"
            : action === "unverify"
              ? "unverify"
              : "delete",
    entity_type,
    entity_id: null,
    entity_name: `bulk:${entity_ids.length}`,
    changes: { action, count: affected, ids: entity_ids },
  });

  return NextResponse.json({ ok: true, affected });
}
