import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { GovOfficeForm } from "@/components/admin/forms/GovOfficeForm";
import type { GovernmentOffice } from "@/types/database";

type Params = { params: Promise<{ id: string }> };

export default async function EditGovOfficePage({ params }: Params) {
  await requirePermission("entities.update");
  const { id } = await params;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [officeRes, categoriesRes, upazilasRes] = await Promise.all([
    supabase
      .from("government_offices")
      .select("*")
      .eq("id", id)
      .maybeSingle<GovernmentOffice>(),
    supabase
      .from("office_categories")
      .select("id, name_bn, sort_order")
      .order("sort_order"),
    supabase.from("upazilas").select("id, name_bn").order("id"),
  ]);

  const o = officeRes.data;
  if (!o) notFound();

  return (
    <div>
      <div className="px-4 md:px-8 pt-6">
        <h1 className="font-display text-3xl font-bold text-ink">অফিস সম্পাদনা</h1>
        <p className="mt-1 text-ink-muted text-sm">{o.name_bn ?? o.name_en}</p>
      </div>
      <GovOfficeForm
        mode="edit"
        initial={{
          id: o.id,
          slug: o.slug,
          name_en: o.name_en,
          name_bn: o.name_bn ?? "",
          category_id: o.category_id,
          address_en: o.address_en,
          address_bn: o.address_bn ?? "",
          upazila_id: o.upazila_id,
          phone: o.phone ?? "",
          hotline: o.hotline ?? "",
          email: o.email ?? "",
          website: o.website ?? "",
          operating_hours: o.operating_hours,
          officer_in_charge: o.officer_in_charge ?? "",
          officer_designation: o.officer_designation ?? "",
          officer_contact: o.officer_contact ?? "",
          services_offered_bn: o.services_offered_bn ?? [],
          documents_required_bn: o.documents_required_bn ?? "",
          fees_info: o.fees_info ?? "",
          status: o.status,
        }}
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
