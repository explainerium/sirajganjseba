import type { Metadata } from "next";
import { createPublicClient } from "@/utils/supabase/public";
import { HospitalCard } from "@/components/hospital/HospitalCard";
import { HospitalsFilter } from "@/components/hospital/HospitalsFilter";
import { ActiveFilterChips } from "@/components/search/ActiveFilterChips";
import type { Hospital, HospitalWithRelations, Upazila } from "@/types/database";
import { hospitalTypeBn, toBanglaDigits } from "@/lib/format";

export const metadata: Metadata = {
  title: "সিরাজগঞ্জের হাসপাতাল ও ক্লিনিক",
  description:
    "সিরাজগঞ্জ জেলার সকল সরকারি ও বেসরকারি হাসপাতাল, ক্লিনিক ও ডায়াগনস্টিক সেন্টার — ঠিকানা, ফোন ও জরুরি সেবার তথ্য।",
  alternates: { canonical: "/hospitals" },
  openGraph: {
    title: "সিরাজগঞ্জের হাসপাতাল ও ক্লিনিক | সিরাজগঞ্জ সেবা",
    description:
      "সকল সরকারি ও বেসরকারি হাসপাতাল, ক্লিনিক ও ডায়াগনস্টিক সেন্টার।",
    url: "/hospitals",
    type: "website",
  },
};

type HospitalRow = Hospital & {
  upazila: HospitalWithRelations["upazila"];
};

type SearchParams = { type?: string; upazila?: string };

export default async function HospitalsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const supabase = createPublicClient();

  const { data: upazilas } = await supabase
    .from("upazilas")
    .select("id, slug, name_bn")
    .order("id", { ascending: true })
    .returns<Array<Pick<Upazila, "id" | "slug" | "name_bn">>>();

  const activeUpazila = sp.upazila
    ? (upazilas ?? []).find((u) => u.slug === sp.upazila) ?? null
    : null;

  let query = supabase
    .from("hospitals")
    .select(
      `*,
       upazila:upazilas!hospitals_upazila_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("status", "active");

  if (sp.type) query = query.eq("type", sp.type);
  if (activeUpazila) query = query.eq("upazila_id", activeUpazila.id);

  const { data: hospitals, error } = await query
    .order("is_verified", { ascending: false })
    .order("name_bn", { ascending: true })
    .returns<HospitalRow[]>();

  if (error) {
    console.error("[hospitals list] Supabase error:", error);
  }

  const list = hospitals ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <header className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">
          সিরাজগঞ্জের হাসপাতাল ও ক্লিনিক
        </h1>
        <p className="mt-2 text-ink-muted">
          মোট {toBanglaDigits(list.length)} টি প্রতিষ্ঠান
        </p>
      </header>

      <ActiveFilterChips
        basePath="/hospitals"
        params={{ type: sp.type, upazila: sp.upazila }}
        labels={[
          { key: "type", label: sp.type ? hospitalTypeBn(sp.type) : "" },
          {
            key: "upazila",
            label: activeUpazila?.name_bn ?? sp.upazila ?? "",
          },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
        <aside>
          <HospitalsFilter
            upazilas={(upazilas ?? []).map((u) => ({
              slug: u.slug,
              name_bn: u.name_bn,
            }))}
          />
        </aside>

        <section>
          {list.length === 0 ? (
            <div className="bg-surface border border-border rounded-2xl p-10 text-center">
              <p className="text-lg text-ink-muted">
                {sp.type || sp.upazila
                  ? "এই ফিল্টারের সাথে কোন হাসপাতাল পাওয়া যায়নি।"
                  : "এই মুহূর্তে কোন হাসপাতাল তালিকায় নেই। শীঘ্রই তথ্য যোগ করা হবে।"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {list.map((h) => (
                <HospitalCard key={h.id} hospital={h} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
