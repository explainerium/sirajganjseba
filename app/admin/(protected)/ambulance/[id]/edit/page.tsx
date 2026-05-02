import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { AmbulanceForm } from "@/components/admin/forms/AmbulanceForm";
import type { AmbulanceService } from "@/types/database";

type Params = { params: Promise<{ id: string }> };

export default async function EditAmbulancePage({ params }: Params) {
  await requirePermission("entities.update");
  const { id } = await params;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [ambRes, upazilasRes] = await Promise.all([
    supabase
      .from("ambulance_services")
      .select("*")
      .eq("id", id)
      .maybeSingle<AmbulanceService>(),
    supabase.from("upazilas").select("id, name_bn").order("id"),
  ]);

  const a = ambRes.data;
  if (!a) notFound();

  return (
    <div>
      <div className="px-4 md:px-8 pt-6">
        <h1 className="font-display text-3xl font-bold text-ink">
          অ্যাম্বুলেন্স সম্পাদনা
        </h1>
        <p className="mt-1 text-ink-muted text-sm">{a.name_bn ?? a.name_en}</p>
      </div>
      <AmbulanceForm
        mode="edit"
        initial={{
          id: a.id,
          slug: a.slug,
          name_en: a.name_en,
          name_bn: a.name_bn ?? "",
          service_type: a.service_type,
          ambulance_category: a.ambulance_category,
          primary_phone: a.primary_phone,
          alternate_phone: a.alternate_phone ?? "",
          whatsapp: a.whatsapp ?? "",
          affiliated_hospital_name: a.affiliated_hospital_name ?? "",
          base_address_en: a.base_address_en ?? "",
          base_address_bn: a.base_address_bn ?? "",
          upazila_id: a.upazila_id,
          coverage_area_bn: a.coverage_area_bn ?? "",
          available_24_7: a.available_24_7,
          price_range_min: a.price_range_min,
          price_range_max: a.price_range_max,
          price_note_bn: a.price_note_bn ?? "",
          has_oxygen: a.has_oxygen,
          has_ventilator: a.has_ventilator,
          has_defibrillator: a.has_defibrillator,
          has_ac: a.has_ac,
          has_freezing: a.has_freezing,
          trained_staff: a.trained_staff,
          response_time_minutes: a.response_time_minutes,
          covers_long_distance: a.covers_long_distance,
          is_verified: a.is_verified,
          status: a.status,
        }}
        upazilas={(upazilasRes.data ?? []).map((x) => ({
          id: x.id as number,
          name_bn: x.name_bn as string,
        }))}
      />
    </div>
  );
}
