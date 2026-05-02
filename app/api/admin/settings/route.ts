import { cookies } from "next/headers";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser, logActivity } from "@/lib/admin-auth";
import { hasPermission } from "@/lib/permissions";
import { SETTINGS_CACHE_TAG } from "@/lib/settings";

const VALID_TYPES = [
  "text",
  "number",
  "boolean",
  "json",
  "array",
  "image_url",
] as const;

type Update = { setting_key: string; setting_value: unknown };

function isValidValueForType(type: string, value: unknown): boolean {
  switch (type) {
    case "text":
    case "image_url":
      return typeof value === "string";
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "boolean":
      return typeof value === "boolean";
    case "array":
      return Array.isArray(value);
    case "json":
      return value !== undefined;
    default:
      return false;
  }
}

export async function PATCH(req: NextRequest) {
  const admin = await getAdminUser();
  if (!admin)
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (!hasPermission(admin.role, "settings.update")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const updates = body?.updates as Update[] | undefined;
  if (!Array.isArray(updates) || updates.length === 0) {
    return NextResponse.json(
      { error: "updates array আবশ্যক" },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const keys = updates.map((u) => u.setting_key);
  const { data: existing } = await supabase
    .from("site_settings")
    .select("setting_key, setting_type, setting_value")
    .in("setting_key", keys);

  const byKey = new Map<
    string,
    { setting_type: string; setting_value: unknown }
  >();
  (existing ?? []).forEach((r) => {
    byKey.set(r.setting_key as string, {
      setting_type: r.setting_type as string,
      setting_value: r.setting_value,
    });
  });

  const errors: string[] = [];
  const validUpdates: Update[] = [];
  for (const u of updates) {
    const meta = byKey.get(u.setting_key);
    if (!meta) {
      errors.push(`unknown key: ${u.setting_key}`);
      continue;
    }
    if (!VALID_TYPES.includes(meta.setting_type as (typeof VALID_TYPES)[number])) {
      errors.push(`bad type for: ${u.setting_key}`);
      continue;
    }
    if (!isValidValueForType(meta.setting_type, u.setting_value)) {
      errors.push(`type mismatch: ${u.setting_key} expects ${meta.setting_type}`);
      continue;
    }
    validUpdates.push(u);
  }
  if (errors.length > 0) {
    return NextResponse.json({ error: errors.join("; ") }, { status: 400 });
  }

  let updated = 0;
  for (const u of validUpdates) {
    const { error } = await supabase
      .from("site_settings")
      .update({
        setting_value: u.setting_value,
        updated_by: admin.id,
      })
      .eq("setting_key", u.setting_key);
    if (error) {
      console.error("[settings PATCH] update error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    updated += 1;
  }

  await logActivity({
    admin,
    action: "update",
    entity_type: "site_settings",
    entity_id: null,
    entity_name: validUpdates.map((u) => u.setting_key).join(", "),
    changes: {
      before: validUpdates.map((u) => ({
        key: u.setting_key,
        value: byKey.get(u.setting_key)?.setting_value,
      })),
      after: validUpdates,
    },
  });

  revalidateTag(SETTINGS_CACHE_TAG, { expire: 0 });

  return NextResponse.json({ ok: true, updated });
}
