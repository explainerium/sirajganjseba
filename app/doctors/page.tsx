import type { Metadata } from "next";
import { createPublicClient } from "@/utils/supabase/public";
import { DoctorCard } from "@/components/doctor/DoctorCard";
import { DoctorFilters } from "@/components/search/DoctorFilters";
import { ActiveFilterChips } from "@/components/search/ActiveFilterChips";
import type {
  Doctor,
  DoctorWithRelations,
  Specialty,
  Upazila,
} from "@/types/database";
import { toBanglaDigits } from "@/lib/format";

export const metadata: Metadata = {
  title: "সিরাজগঞ্জের সকল ডাক্তার",
  description:
    "সিরাজগঞ্জ জেলার সকল বিশেষজ্ঞ ডাক্তারের তালিকা — চেম্বার ঠিকানা, ফোন নম্বর ও ভিজিটিং আওয়ার সহ। বিশেষত্ব, উপজেলা ও লিঙ্গ অনুযায়ী ফিল্টার করুন।",
  alternates: { canonical: "/doctors" },
  openGraph: {
    title: "সিরাজগঞ্জের সকল ডাক্তার | সিরাজগঞ্জ সেবা",
    description:
      "সিরাজগঞ্জ জেলার সকল বিশেষজ্ঞ ডাক্তারের তালিকা — চেম্বার ঠিকানা, ফোন ও ভিজিটিং আওয়ার।",
    url: "/doctors",
    type: "website",
  },
};

type DoctorRow = Doctor & {
  specialty: DoctorWithRelations["specialty"];
  upazila: DoctorWithRelations["upazila"];
  primary_hospital: DoctorWithRelations["primary_hospital"];
};

type SearchParams = {
  specialty?: string;
  upazila?: string;
  gender?: string;
};

const GENDER_LABEL: Record<string, string> = {
  male: "পুরুষ",
  female: "মহিলা",
};

export default async function DoctorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const supabase = createPublicClient();

  const [specialtiesRes, upazilasRes] = await Promise.all([
    supabase
      .from("specialties")
      .select("id, slug, name_bn, icon, sort_order")
      .order("sort_order", { ascending: true })
      .returns<Array<Pick<Specialty, "id" | "slug" | "name_bn" | "icon" | "sort_order">>>(),
    supabase
      .from("upazilas")
      .select("id, slug, name_bn")
      .order("id", { ascending: true })
      .returns<Array<Pick<Upazila, "id" | "slug" | "name_bn">>>(),
  ]);

  const specialties = specialtiesRes.data ?? [];
  const upazilas = upazilasRes.data ?? [];

  const activeSpecialty = sp.specialty
    ? specialties.find((s) => s.slug === sp.specialty) ?? null
    : null;
  const activeUpazila = sp.upazila
    ? upazilas.find((u) => u.slug === sp.upazila) ?? null
    : null;

  let query = supabase
    .from("doctors")
    .select(
      `*,
       specialty:specialties!doctors_specialty_id_fkey(id, slug, name_bn, name_en, icon),
       upazila:upazilas!doctors_upazila_id_fkey(id, slug, name_bn, name_en),
       primary_hospital:hospitals!doctors_primary_hospital_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("status", "active");

  if (activeSpecialty) query = query.eq("specialty_id", activeSpecialty.id);
  if (activeUpazila) query = query.eq("upazila_id", activeUpazila.id);
  if (sp.gender === "male" || sp.gender === "female") {
    query = query.eq("gender", sp.gender);
  }

  const { data: doctors, error } = await query
    .order("is_verified", { ascending: false })
    .order("name_bn", { ascending: true })
    .returns<DoctorRow[]>();

  if (error) {
    console.error("[doctors list] Supabase error:", error);
  }

  const list = doctors ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <header className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">
          সিরাজগঞ্জের ডাক্তার তালিকা
        </h1>
        <p className="mt-2 text-ink-muted">
          মোট {toBanglaDigits(list.length)} জন ডাক্তার
        </p>
      </header>

      <ActiveFilterChips
        basePath="/doctors"
        params={{
          specialty: sp.specialty,
          upazila: sp.upazila,
          gender: sp.gender,
        }}
        labels={[
          {
            key: "specialty",
            label: activeSpecialty?.name_bn ?? sp.specialty ?? "",
          },
          {
            key: "upazila",
            label: activeUpazila?.name_bn ?? sp.upazila ?? "",
          },
          {
            key: "gender",
            label: sp.gender ? GENDER_LABEL[sp.gender] ?? sp.gender : "",
          },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
        <aside>
          <DoctorFilters
            specialties={specialties.map((s) => ({
              slug: s.slug,
              name_bn: s.name_bn,
              icon: s.icon,
            }))}
            upazilas={upazilas.map((u) => ({
              slug: u.slug,
              name_bn: u.name_bn,
            }))}
          />
        </aside>

        <section>
          {list.length === 0 ? (
            <div className="bg-surface border border-border rounded-2xl p-10 text-center">
              <p className="text-lg text-ink-muted">
                {sp.specialty || sp.upazila || sp.gender
                  ? "এই ফিল্টারের সাথে কোন ডাক্তার পাওয়া যায়নি।"
                  : "এই মুহূর্তে কোন ডাক্তার তালিকায় নেই। শীঘ্রই তথ্য যোগ করা হবে।"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {list.map((d) => (
                <DoctorCard key={d.id} doctor={d} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
