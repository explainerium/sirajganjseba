import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { UtilityForm } from "@/components/admin/forms/UtilityForm";
import type { UtilityService } from "@/types/database";

type Params = { params: Promise<{ id: string }> };

export default async function EditUtilityPage({ params }: Params) {
  await requirePermission("entities.update");
  const { id } = await params;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [utilityRes, upazilasRes] = await Promise.all([
    supabase
      .from("utility_services")
      .select("*")
      .eq("id", id)
      .maybeSingle<UtilityService>(),
    supabase.from("upazilas").select("id, name_bn").order("id"),
  ]);

  const u = utilityRes.data;
  if (!u) notFound();

  return (
    <div>
      <div className="px-4 md:px-8 pt-6">
        <h1 className="font-display text-3xl font-bold text-ink">
          ইউটিলিটি সম্পাদনা
        </h1>
        <p className="mt-1 text-ink-muted text-sm">{u.name_bn ?? u.name_en}</p>
      </div>
      <UtilityForm
        mode="edit"
        initial={{
          id: u.id,
          slug: u.slug,
          name_en: u.name_en,
          name_bn: u.name_bn ?? "",
          service_type: u.service_type,
          provider_type: u.provider_type,
          address_en: u.address_en,
          address_bn: u.address_bn ?? "",
          upazila_id: u.upazila_id,
          phone: u.phone ?? "",
          hotline: u.hotline ?? "",
          complaint_number: u.complaint_number ?? "",
          emergency_phone: u.emergency_phone ?? "",
          whatsapp: u.whatsapp ?? "",
          email: u.email ?? "",
          website: u.website ?? "",
          operating_hours: u.operating_hours,
          available_24_7: u.available_24_7,
          complaint_procedure_bn: u.complaint_procedure_bn ?? "",
          required_documents_bn: u.required_documents_bn ?? [],
          bill_payment_methods: u.bill_payment_methods ?? [],
          service_area_bn: u.service_area_bn ?? "",
          service_area_en: u.service_area_en ?? "",
          officer_in_charge: u.officer_in_charge ?? "",
          officer_designation: u.officer_designation ?? "",
          officer_contact: u.officer_contact ?? "",
          is_verified: u.is_verified,
          status: u.status,
        }}
        upazilas={(upazilasRes.data ?? []).map((x) => ({
          id: x.id as number,
          name_bn: x.name_bn as string,
        }))}
      />
    </div>
  );
}
