import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/permissions";

type Params = { params: Promise<{ id: string }> };

export async function PUT(req: NextRequest, { params }: Params) {
  const { id } = await params;
  const admin = await getAdminUser();
  if (!admin)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "entities.update")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  // Only super_admin/admin/editor can set is_verified; enforce explicitly.
  if ("is_verified" in body && !hasPermission(admin.role, "entities.verify")) {
    return NextResponse.json(
      { error: "যাচাই করার অনুমতি নেই" },
      { status: 403 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: before } = await supabase
    .from("doctors")
    .select("name_en, name_bn, is_verified, status")
    .eq("id", id)
    .maybeSingle();

  const patch: Record<string, unknown> = { ...body };
  if ("is_verified" in patch && patch.is_verified === true) {
    patch.verification_date = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("doctors")
    .update(patch)
    .eq("id", id)
    .select("id, slug, name_en, name_bn")
    .maybeSingle();

  if (error) {
    console.error("[doctors PUT] error:", error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const action: "verify" | "unverify" | "update" =
    "is_verified" in body
      ? body.is_verified
        ? "verify"
        : "unverify"
      : "update";

  await logActivity({
    admin,
    action,
    entity_type: "doctor",
    entity_id: id,
    entity_name: data.name_bn ?? data.name_en,
    changes: { before, after: patch },
  });

  return NextResponse.json({ ok: true, doctor: data });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const admin = await getAdminUser();
  if (!admin)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "entities.delete")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: before } = await supabase
    .from("doctors")
    .select("name_en, name_bn")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("doctors").delete().eq("id", id);
  if (error) {
    console.error("[doctors DELETE] error:", error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logActivity({
    admin,
    action: "delete",
    entity_type: "doctor",
    entity_id: id,
    entity_name: before?.name_bn ?? before?.name_en ?? null,
  });

  return NextResponse.json({ ok: true });
}
