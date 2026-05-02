import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/utils/supabase/public";
import { GovOfficeCard } from "@/components/gov/GovOfficeCard";
import type {
  GovernmentOffice,
  GovernmentOfficeWithRelations,
  OfficeCategory,
} from "@/types/database";
import { toBanglaDigits } from "@/lib/format";

type OfficeRow = GovernmentOffice & {
  category: GovernmentOfficeWithRelations["category"];
  upazila: GovernmentOfficeWithRelations["upazila"];
};

export async function generateStaticParams() {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("office_categories")
    .select("slug")
    .returns<Pick<OfficeCategory, "slug">[]>();
  return (data ?? []).map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("office_categories")
    .select("name_bn, name_en")
    .eq("slug", category)
    .maybeSingle();
  const title = data?.name_bn
    ? `${data.name_bn} - সিরাজগঞ্জ সেবা`
    : "সরকারি অফিস - সিরাজগঞ্জ সেবা";
  return {
    title,
    description: `সিরাজগঞ্জ জেলার ${data?.name_bn ?? ""} তালিকা ও যোগাযোগের তথ্য`,
  };
}

export default async function CategoryOfficesPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const supabase = createPublicClient();

  const { data: cat } = await supabase
    .from("office_categories")
    .select("id, slug, name_bn, name_en, icon")
    .eq("slug", category)
    .maybeSingle<
      Pick<OfficeCategory, "id" | "slug" | "name_bn" | "name_en" | "icon">
    >();

  if (!cat) notFound();

  const { data: offices } = await supabase
    .from("government_offices")
    .select(
      `*,
       category:office_categories!government_offices_category_id_fkey(id, slug, name_bn, name_en, icon),
       upazila:upazilas!government_offices_upazila_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("status", "active")
    .eq("category_id", cat.id)
    .order("name_en", { ascending: true })
    .returns<OfficeRow[]>();

  const list = offices ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <header className="mb-8">
        <div className="text-4xl mb-2">{cat.icon ?? "🏛️"}</div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">
          {cat.name_bn}
        </h1>
        <p className="mt-2 text-ink-muted">
          মোট {toBanglaDigits(list.length)} টি অফিস
        </p>
      </header>

      {list.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-10 text-center">
          <p className="text-lg text-ink-muted">
            এই ক্যাটাগরিতে এখন কোন অফিস তালিকায় নেই।
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map((o) => (
            <GovOfficeCard key={o.id} office={o} />
          ))}
        </div>
      )}
    </div>
  );
}
