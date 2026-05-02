import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { HospitalForm } from "@/components/admin/forms/HospitalForm";
import type { Hospital } from "@/types/database";

type Params = { params: Promise<{ id: string }> };

export default async function EditHospitalPage({ params }: Params) {
  await requirePermission("entities.update");
  const { id } = await params;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [hospitalRes, upazilasRes] = await Promise.all([
    supabase.from("hospitals").select("*").eq("id", id).maybeSingle<Hospital>(),
    supabase.from("upazilas").select("id, name_bn").order("id"),
  ]);

  const h = hospitalRes.data;
  if (!h) notFound();

  return (
    <div>
      <div className="px-4 md:px-8 pt-6">
        <h1 className="font-display text-3xl font-bold text-ink">
          হাসপাতাল সম্পাদনা
        </h1>
        <p className="mt-1 text-ink-muted text-sm">{h.name_bn ?? h.name_en}</p>
      </div>
      <HospitalForm
        mode="edit"
        initial={{
          id: h.id,
          slug: h.slug,
          name_en: h.name_en,
          name_bn: h.name_bn ?? "",
          type: h.type ?? "private",
          address_en: h.address_en,
          address_bn: h.address_bn ?? "",
          upazila_id: h.upazila_id,
          phone: h.phone ?? "",
          emergency_phone: h.emergency_phone ?? "",
          alternate_phone: h.alternate_phone ?? "",
          email: h.email ?? "",
          website: h.website ?? "",
          bed_count: h.bed_count,
          services: h.services ?? [],
          open_24_hours: h.open_24_hours,
          is_verified: h.is_verified,
          status: h.status,
        }}
        upazilas={(upazilasRes.data ?? []).map((u) => ({
          id: u.id as number,
          name_bn: u.name_bn as string,
        }))}
      />
    </div>
  );
}
