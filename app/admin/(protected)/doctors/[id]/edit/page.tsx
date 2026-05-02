import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { DoctorForm } from "@/components/admin/forms/DoctorForm";
import type { Doctor } from "@/types/database";

type Params = { params: Promise<{ id: string }> };

export default async function EditDoctorPage({ params }: Params) {
  await requirePermission("entities.update");
  const { id } = await params;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [doctorRes, specialtiesRes, upazilasRes, hospitalsRes] =
    await Promise.all([
      supabase
        .from("doctors")
        .select("*")
        .eq("id", id)
        .maybeSingle<Doctor>(),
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

  const d = doctorRes.data;
  if (!d) notFound();

  return (
    <div>
      <div className="px-4 md:px-8 pt-6">
        <h1 className="font-display text-3xl font-bold text-ink">
          ডাক্তার সম্পাদনা
        </h1>
        <p className="mt-1 text-ink-muted text-sm">
          {d.name_bn ?? d.name_en}
          {d.is_verified ? (
            <span className="ml-2 text-xs bg-success/10 text-success px-2 py-0.5 rounded-full">
              ✓ যাচাইকৃত
            </span>
          ) : null}
        </p>
      </div>
      <DoctorForm
        mode="edit"
        initial={{
          id: d.id,
          slug: d.slug,
          name_en: d.name_en,
          name_bn: d.name_bn ?? "",
          designation: d.designation ?? "",
          gender: d.gender,
          qualifications: d.qualifications ?? [],
          bmdc_number: d.bmdc_number ?? "",
          specialty_id: d.specialty_id,
          phone: d.phone ?? "",
          alternate_phone: d.alternate_phone ?? "",
          whatsapp: d.whatsapp ?? "",
          email: d.email ?? "",
          primary_hospital_id: d.primary_hospital_id,
          upazila_id: d.upazila_id,
          chambers: d.chambers ?? [],
          consultation_fee_min: d.consultation_fee_min,
          consultation_fee_max: d.consultation_fee_max,
          years_experience: d.years_experience,
          languages: d.languages ?? [],
          bio_bn: d.bio_bn ?? "",
          bio_en: d.bio_en ?? "",
          is_verified: d.is_verified,
          status: d.status,
        }}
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
