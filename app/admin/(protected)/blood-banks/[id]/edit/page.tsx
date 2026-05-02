import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { BloodBankForm } from "@/components/admin/forms/BloodBankForm";
import type { BloodBank } from "@/types/database";

type Params = { params: Promise<{ id: string }> };

export default async function EditBloodBankPage({ params }: Params) {
  await requirePermission("entities.update");
  const { id } = await params;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [bRes, upazilasRes] = await Promise.all([
    supabase
      .from("blood_banks")
      .select("*")
      .eq("id", id)
      .maybeSingle<BloodBank>(),
    supabase.from("upazilas").select("id, name_bn").order("id"),
  ]);

  const b = bRes.data;
  if (!b) notFound();

  return (
    <div>
      <div className="px-4 md:px-8 pt-6">
        <h1 className="font-display text-3xl font-bold text-ink">
          রক্ত সংগ্রহ সম্পাদনা
        </h1>
        <p className="mt-1 text-ink-muted text-sm">{b.name_bn ?? b.name_en}</p>
      </div>
      <BloodBankForm
        mode="edit"
        initial={{
          id: b.id,
          slug: b.slug,
          name_en: b.name_en,
          name_bn: b.name_bn ?? "",
          bank_type: b.bank_type,
          phone: b.phone,
          emergency_phone: b.emergency_phone ?? "",
          hotline: b.hotline ?? "",
          whatsapp: b.whatsapp ?? "",
          email: b.email ?? "",
          facebook_page: b.facebook_page ?? "",
          address_en: b.address_en,
          address_bn: b.address_bn ?? "",
          upazila_id: b.upazila_id,
          affiliated_hospital_name: b.affiliated_hospital_name ?? "",
          available_24_7: b.available_24_7,
          has_a_positive: b.has_a_positive,
          has_a_negative: b.has_a_negative,
          has_b_positive: b.has_b_positive,
          has_b_negative: b.has_b_negative,
          has_ab_positive: b.has_ab_positive,
          has_ab_negative: b.has_ab_negative,
          has_o_positive: b.has_o_positive,
          has_o_negative: b.has_o_negative,
          accepts_donors: b.accepts_donors,
          provides_blood: b.provides_blood,
          testing_services: b.testing_services ?? [],
          donation_requirements_bn: b.donation_requirements_bn ?? "",
          donor_benefits_bn: b.donor_benefits_bn ?? "",
          price_per_bag: b.price_per_bag,
          price_note_bn: b.price_note_bn ?? "",
          is_verified: b.is_verified,
          status: b.status,
        }}
        upazilas={(upazilasRes.data ?? []).map((x) => ({
          id: x.id as number,
          name_bn: x.name_bn as string,
        }))}
      />
    </div>
  );
}
