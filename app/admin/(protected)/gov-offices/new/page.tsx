import { cookies } from "next/headers";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { GovOfficeForm } from "@/components/admin/forms/GovOfficeForm";

export default async function NewGovOfficePage() {
  await requirePermission("entities.create");

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [categoriesRes, upazilasRes] = await Promise.all([
    supabase
      .from("office_categories")
      .select("id, name_bn, sort_order")
      .order("sort_order"),
    supabase.from("upazilas").select("id, name_bn").order("id"),
  ]);

  return (
    <div>
      <div className="px-4 md:px-8 pt-6">
        <h1 className="font-display text-3xl font-bold text-ink">নতুন সরকারি অফিস</h1>
      </div>
      <GovOfficeForm
        mode="create"
        categories={(categoriesRes.data ?? []).map((c) => ({
          id: c.id as number,
          name_bn: c.name_bn as string,
        }))}
        upazilas={(upazilasRes.data ?? []).map((u) => ({
          id: u.id as number,
          name_bn: u.name_bn as string,
        }))}
      />
    </div>
  );
}
