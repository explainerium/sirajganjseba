import { cookies } from "next/headers";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { hasPermission } from "@/lib/permissions";
import {
  SiteSettingsForm,
  type SettingDTO,
} from "@/components/admin/SiteSettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSiteSettingsPage() {
  const admin = await requirePermission("settings.view");
  const canUpdate = hasPermission(admin.role, "settings.update");

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data } = await supabase
    .from("site_settings")
    .select(
      "id, setting_key, setting_value, setting_type, category, label_bn, label_en, description_bn, is_public, display_order",
    )
    .order("category", { ascending: true })
    .order("display_order", { ascending: true })
    .returns<SettingDTO[]>();

  return (
    <div className="px-4 md:px-8 py-6">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-bold text-ink">
          সাইট সেটিংস
        </h1>
        <p className="mt-1 text-ink-muted text-sm">
          সাইটের নাম, যোগাযোগ, জরুরি নম্বর ও সিস্টেম কনফিগারেশন।
        </p>
      </header>
      <SiteSettingsForm settings={data ?? []} canUpdate={canUpdate} />
    </div>
  );
}
