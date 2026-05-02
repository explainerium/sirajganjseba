import { cookies } from "next/headers";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { DoctorForm } from "@/components/admin/forms/DoctorForm";

export default async function NewDoctorPage() {
  await requirePermission("entities.create");

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [specialtiesRes, upazilasRes, hospitalsRes] = await Promise.all([
    supabase
      .from("specialties")
      .select("id, name_bn, sort_order")
      .order("sort_order"),
    supabase.from("upazilas").select("id, name_bn").order("id"),
    supabase
      .from("hospitals")
      .select("id, name_en, name_bn")
      .eq("status", "active")
      .order("name_en"),
  ]);

  return (
    <div>
      <div className="px-4 md:px-8 pt-6">
        <h1 className="font-display text-3xl font-bold text-ink">নতুন ডাক্তার</h1>
        <p className="mt-1 text-ink-muted text-sm">
          ডাক্তারের সকল তথ্য নিচের ফর্মে পূরণ করুন।
        </p>
      </div>
      <DoctorForm
        mode="create"
        specialties={(specialtiesRes.data ?? []).map((s) => ({
          id: s.id as number,
          name_bn: s.name_bn as string,
        }))}
        upazilas={(upazilasRes.data ?? []).map((u) => ({
          id: u.id as number,
          name_bn: u.name_bn as string,
        }))}
        hospitals={(hospitalsRes.data ?? []).map((h) => ({
          id: h.id as string,
          name_en: h.name_en as string,
          name_bn: (h.name_bn as string | null) ?? null,
        }))}
      />
    </div>
  );
}
