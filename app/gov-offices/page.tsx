import type { Metadata } from "next";
import Link from "next/link";
import { createPublicClient } from "@/utils/supabase/public";
import { GovOfficeCard } from "@/components/gov/GovOfficeCard";
import { GovCategoryBar } from "@/components/gov/GovCategoryBar";
import { ActiveFilterChips } from "@/components/search/ActiveFilterChips";
import type {
  GovernmentOffice,
  GovernmentOfficeWithRelations,
  OfficeCategory,
} from "@/types/database";
import { toBanglaDigits } from "@/lib/format";

export const metadata: Metadata = {
  title: "সিরাজগঞ্জের সরকারি অফিস",
  description:
    "সিরাজগঞ্জ জেলার সকল সরকারি অফিস ও সেবা — UNO অফিস, ভূমি অফিস, থানা, ফায়ার সার্ভিস, পাসপোর্ট অফিস এবং আরও। সরাসরি ফোন ও অবস্থানের তথ্য।",
  alternates: { canonical: "/gov-offices" },
  openGraph: {
    title: "সিরাজগঞ্জের সরকারি অফিস | সিরাজগঞ্জ সেবা",
    description:
      "সকল সরকারি অফিস ও সেবার তথ্য — UNO, ভূমি, থানা, ফায়ার সার্ভিস, পাসপোর্ট, নির্বাচন ও আরও।",
    url: "/gov-offices",
    type: "website",
  },
};

type OfficeRow = GovernmentOffice & {
  category: GovernmentOfficeWithRelations["category"];
  upazila: GovernmentOfficeWithRelations["upazila"];
};

type SearchParams = { category?: string; q?: string };

export default async function GovOfficesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const supabase = createPublicClient();

  const { data: categories } = await supabase
    .from("office_categories")
    .select("id, slug, name_bn, name_en, icon, sort_order")
    .order("sort_order", { ascending: true })
    .returns<OfficeCategory[]>();

  const activeCategory = sp.category
    ? (categories ?? []).find((c) => c.slug === sp.category) ?? null
    : null;

  let query = supabase
    .from("government_offices")
    .select(
      `*,
       category:office_categories!government_offices_category_id_fkey(id, slug, name_bn, name_en, icon),
       upazila:upazilas!government_offices_upazila_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("status", "active");

  if (activeCategory) query = query.eq("category_id", activeCategory.id);
  if (sp.q && sp.q.trim()) {
    const pattern = `%${sp.q.trim()}%`;
    query = query.or(`name_bn.ilike.${pattern},name_en.ilike.${pattern}`);
  }

  const { data: offices } = await query
    .order("name_bn", { ascending: true })
    .returns<OfficeRow[]>();

  const officesByCategory = new Map<number, OfficeRow[]>();
  (offices ?? []).forEach((o) => {
    if (o.category_id === null) return;
    const bucket = officesByCategory.get(o.category_id) ?? [];
    bucket.push(o);
    officesByCategory.set(o.category_id, bucket);
  });

  const showGrouped = !activeCategory && !sp.q?.trim();

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <header className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">
          সিরাজগঞ্জের সরকারি অফিস
        </h1>
        <p className="mt-2 text-ink-muted">
          মোট {toBanglaDigits(offices?.length ?? 0)} টি অফিস
          {activeCategory ? ` — ${activeCategory.name_bn}` : ""}
        </p>
      </header>

      <GovCategoryBar
        categories={(categories ?? []).map((c) => ({
          slug: c.slug,
          name_bn: c.name_bn,
          icon: c.icon,
        }))}
        activeCategory={activeCategory?.slug}
        q={sp.q}
      />

      <ActiveFilterChips
        basePath="/gov-offices"
        params={{ category: sp.category, q: sp.q }}
        labels={[
          {
            key: "category",
            label: activeCategory?.name_bn ?? sp.category ?? "",
          },
          { key: "q", label: sp.q ? `"${sp.q}"` : "" },
        ]}
      />

      {(offices ?? []).length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-10 text-center">
          <p className="text-lg text-ink-muted">
            {activeCategory || sp.q
              ? "এই ফিল্টারের সাথে কোন অফিস পাওয়া যায়নি।"
              : "এই মুহূর্তে কোন অফিস তালিকায় নেই।"}
          </p>
        </div>
      ) : showGrouped ? (
        <div className="space-y-10">
          {(categories ?? []).map((cat) => {
            const list = officesByCategory.get(cat.id) ?? [];
            return (
              <section key={cat.id} id={`cat-${cat.slug}`}>
                <div className="flex items-center justify-between gap-4 mb-4">
                  <h2 className="font-display text-2xl font-bold text-ink flex items-center gap-2">
                    <span aria-hidden="true">{cat.icon ?? "🏛️"}</span>
                    {cat.name_bn}
                  </h2>
                  {list.length > 0 ? (
                    <Link
                      href={`/gov-offices?category=${cat.slug}`}
                      className="text-sm text-primary hover:underline font-medium"
                    >
                      আরও দেখুন →
                    </Link>
                  ) : null}
                </div>

                {list.length === 0 ? (
                  <div className="bg-surface border border-border rounded-2xl p-6 text-center text-ink-subtle text-sm">
                    শীঘ্রই যোগ করা হবে
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {list.slice(0, 6).map((o) => (
                      <GovOfficeCard key={o.id} office={o} />
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {(offices ?? []).map((o) => (
            <GovOfficeCard key={o.id} office={o} />
          ))}
        </div>
      )}
    </div>
  );
}
