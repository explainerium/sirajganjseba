import { cookies } from "next/headers";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { AmbulanceForm } from "@/components/admin/forms/AmbulanceForm";

export default async function NewAmbulancePage() {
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
        <h1 className="font-display text-3xl font-bold text-ink">
          নতুন অ্যাম্বুলেন্স সেবা
        </h1>
      </div>
      <AmbulanceForm
        mode="create"
        upazilas={(upazilas ?? []).map((u) => ({
          id: u.id as number,
          name_bn: u.name_bn as string,
        }))}
      />
    </div>
  );
}
