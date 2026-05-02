import { cookies } from "next/headers";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { HospitalForm } from "@/components/admin/forms/HospitalForm";

export default async function NewHospitalPage() {
  await requirePermission("entities.create");

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: upazilas } = await supabase
    .from("upazilas")
    .select("id, name_bn")
    .order("id");

  return (
    <div>
      <div className="px-4 md:px-8 pt-6">
        <h1 className="font-display text-3xl font-bold text-ink">নতুন হাসপাতাল</h1>
      </div>
      <HospitalForm
        mode="create"
        upazilas={(upazilas ?? []).map((u) => ({
          id: u.id as number,
          name_bn: u.name_bn as string,
        }))}
      />
    </div>
  );
}
