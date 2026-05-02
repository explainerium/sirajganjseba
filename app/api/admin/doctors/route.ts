import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/permissions";

export async function POST(req: NextRequest) {
  const admin = await getAdminUser();
  if (!admin)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "entities.create")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  if (!body.name_en || !body.slug) {
    return NextResponse.json(
      { error: "Name (English) ও slug আবশ্যক" },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data, error } = await supabase
    .from("doctors")
    .insert({
      ...body,
      data_source: body.data_source ?? "admin",
    })
    .select("id, slug, name_en, name_bn")
    .single();

  if (error) {
    console.error("[doctors POST] error:", error);
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logActivity({
    admin,
    action: "create",
    entity_type: "doctor",
    entity_id: data.id,
    entity_name: data.name_bn ?? data.name_en,
  });

  return NextResponse.json({ ok: true, doctor: data });
}
