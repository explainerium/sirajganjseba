import type { Metadata } from "next";
import { Phone } from "lucide-react";
import { createPublicClient } from "@/utils/supabase/public";
import { AmbulanceCard } from "@/components/ambulance/AmbulanceCard";
import { AmbulanceTypeTab } from "@/components/ambulance/AmbulanceTypeTab";
import { AmbulanceFilters } from "@/components/ambulance/AmbulanceFilters";
import { ActiveFilterChips } from "@/components/search/ActiveFilterChips";
import type {
  AmbulanceService,
  AmbulanceServiceType,
  AmbulanceServiceWithRelations,
  Upazila,
} from "@/types/database";
import {
  ambulanceCategoryBn,
  ambulanceServiceBn,
  toBanglaDigits,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "অ্যাম্বুলেন্স সেবা",
  description:
    "সিরাজগঞ্জ জেলার সকল অ্যাম্বুলেন্স সেবা — সরকারি, বেসরকারি, হাসপাতাল ভিত্তিক ও NGO। জাতীয় ১৯৯ হটলাইন বিনামূল্যে।",
  alternates: { canonical: "/ambulance" },
  openGraph: {
    title: "অ্যাম্বুলেন্স সেবা | সিরাজগঞ্জ সেবা",
    description: "জরুরি অ্যাম্বুলেন্সের ফোন নম্বর, কভারেজ এলাকা ও মূল্য।",
    url: "/ambulance",
    type: "website",
  },
};

type AmbulanceRow = AmbulanceService & {
  upazila: AmbulanceServiceWithRelations["upazila"];
};

const VALID_TYPES: AmbulanceServiceType[] = [
  "government",
  "private",
  "hospital_affiliated",
  "ngo",
];

function isValidType(v: string | undefined): v is AmbulanceServiceType {
  return !!v && (VALID_TYPES as string[]).includes(v);
}

const FEATURE_COLUMN: Record<string, keyof AmbulanceService> = {
  oxygen: "has_oxygen",
  ventilator: "has_ventilator",
  defibrillator: "has_defibrillator",
  ac: "has_ac",
};

const FEATURE_LABEL: Record<string, string> = {
  oxygen: "অক্সিজেন",
  ventilator: "ভেন্টিলেটর",
  defibrillator: "ডিফিব্রিলেটর",
  ac: "এসি",
};

export default async function AmbulancePage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    category?: string;
    upazila?: string;
    open24?: string;
    feature?: string;
  }>;
}) {
  const sp = await searchParams;
  const supabase = createPublicClient();

  const currentType: AmbulanceServiceType | null = isValidType(sp.type)
    ? sp.type
    : null;

  const [upazilasRes, listRes, countsRes] = await Promise.all([
    supabase
      .from("upazilas")
      .select("slug, name_bn")
      .order("id")
      .returns<Array<Pick<Upazila, "slug" | "name_bn">>>(),
    (async () => {
      let q = supabase
        .from("ambulance_services")
        .select(
          `*, upazila:upazilas!ambulance_services_upazila_id_fkey(id, slug, name_bn, name_en)`,
        )
        .eq("status", "active");
      if (currentType) q = q.eq("service_type", currentType);
      if (sp.category) q = q.eq("ambulance_category", sp.category);
      if (sp.open24 === "1") q = q.eq("available_24_7", true);
      if (sp.feature && FEATURE_COLUMN[sp.feature]) {
        q = q.eq(FEATURE_COLUMN[sp.feature] as string, true);
      }
      if (sp.upazila) {
        const { data: up } = await supabase
          .from("upazilas")
          .select("id")
          .eq("slug", sp.upazila)
          .maybeSingle();
        if (up?.id) q = q.eq("upazila_id", up.id);
      }
      return q
        .order("is_verified", { ascending: false })
        .order("name_bn", { ascending: true })
        .returns<AmbulanceRow[]>();
    })(),
    supabase
      .from("ambulance_services")
      .select("service_type")
      .eq("status", "active")
      .returns<Array<{ service_type: AmbulanceServiceType }>>(),
  ]);

  const list = listRes.data ?? [];

  const counts: Record<"all" | AmbulanceServiceType, number> = {
    all: countsRes.data?.length ?? 0,
    government: 0,
    private: 0,
    hospital_affiliated: 0,
    ngo: 0,
  };
  (countsRes.data ?? []).forEach((r) => {
    counts[r.service_type] = (counts[r.service_type] ?? 0) + 1;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <header className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">
          অ্যাম্বুলেন্স সেবা — সিরাজগঞ্জ
        </h1>
        <p className="mt-2 text-ink-muted">
          জরুরি অ্যাম্বুলেন্সের তথ্য, কভারেজ এলাকা ও সরাসরি ফোন
        </p>
      </header>

      <section className="mb-8 bg-emergency-bg border-l-4 border-emergency rounded-2xl p-5 md:flex md:items-center md:justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-wide text-emergency font-semibold">
            জাতীয় অ্যাম্বুলেন্স সেবা
          </p>
          <p className="mt-1 text-lg md:text-xl font-semibold text-ink">
            ১৯৯ — বিনামূল্যে / ভর্তুকি যুক্ত (২৪/৭)
          </p>
        </div>
        <a
          href="tel:199"
          aria-label="জাতীয় অ্যাম্বুলেন্স সেবায় কল করুন ১৯৯"
          className="mt-4 md:mt-0 inline-flex items-center justify-center gap-2 bg-emergency text-white font-bold text-2xl md:text-3xl px-6 py-3 min-h-[56px] rounded-xl shadow-sm hover:brightness-110 transition-all"
        >
          <Phone className="h-6 w-6" aria-hidden="true" />
          ১৯৯
        </a>
      </section>

      <AmbulanceTypeTab
        current={currentType ?? "all"}
        counts={counts}
        preservedParams={{
          category: sp.category,
          upazila: sp.upazila,
          open24: sp.open24,
          feature: sp.feature,
        }}
      />

      <ActiveFilterChips
        basePath="/ambulance"
        params={{
          type: sp.type,
          category: sp.category,
          upazila: sp.upazila,
          open24: sp.open24,
          feature: sp.feature,
        }}
        labels={[
          {
            key: "category",
            label: sp.category ? ambulanceCategoryBn(sp.category) : "",
          },
          {
            key: "upazila",
            label:
              (upazilasRes.data ?? []).find((u) => u.slug === sp.upazila)
                ?.name_bn ?? (sp.upazila ?? ""),
          },
          { key: "open24", label: sp.open24 === "1" ? "২৪/৭ চালু" : "" },
          {
            key: "feature",
            label: sp.feature ? FEATURE_LABEL[sp.feature] ?? sp.feature : "",
          },
        ]}
      />

      <p className="text-sm text-ink-muted mb-4">
        {currentType
          ? `${ambulanceServiceBn(currentType)} — ${toBanglaDigits(list.length)} টি সেবা`
          : `মোট ${toBanglaDigits(list.length)} টি অ্যাম্বুলেন্স সেবা`}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
        <aside>
          <AmbulanceFilters
            upazilas={(upazilasRes.data ?? []).map((u) => ({
              slug: u.slug,
              name_bn: u.name_bn,
            }))}
          />
        </aside>

        <section>
          {list.length === 0 ? (
            <div className="bg-surface border border-border rounded-2xl p-10 text-center">
              <p className="text-lg text-ink-muted">
                {currentType
                  ? `${ambulanceServiceBn(currentType)} অ্যাম্বুলেন্সের তথ্য শীঘ্রই যোগ করা হবে।`
                  : "এই মুহূর্তে কোন অ্যাম্বুলেন্সের তথ্য নেই।"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {list.map((s) => (
                <AmbulanceCard key={s.id} service={s} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
