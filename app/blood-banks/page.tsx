import type { Metadata } from "next";
import { createPublicClient } from "@/utils/supabase/public";
import { BloodBankCard } from "@/components/bloodbank/BloodBankCard";
import { BloodBankTypeTab } from "@/components/bloodbank/BloodBankTypeTab";
import { BloodBankFilters } from "@/components/bloodbank/BloodBankFilters";
import { BloodGroupFinder } from "@/components/bloodbank/BloodGroupFinder";
import { ActiveFilterChips } from "@/components/search/ActiveFilterChips";
import type {
  BloodBank,
  BloodBankType,
  BloodBankWithRelations,
  Upazila,
} from "@/types/database";
import {
  bloodBankTypeBn,
  bloodGroupColumn,
  bloodGroupLabel,
  toBanglaDigits,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "রক্ত সংগ্রহ কেন্দ্র",
  description:
    "সিরাজগঞ্জ জেলার রক্ত সংগ্রহ কেন্দ্র, ব্লাড ব্যাংক ও স্বেচ্ছাসেবী রক্তদাতা সংগঠন — গ্রুপ অনুযায়ী খুঁজুন।",
  alternates: { canonical: "/blood-banks" },
  openGraph: {
    title: "রক্ত সংগ্রহ কেন্দ্র | সিরাজগঞ্জ সেবা",
    description: "ব্লাড ব্যাংক, রক্তদাতা সংগঠন ও জরুরি ফোন।",
    url: "/blood-banks",
    type: "website",
  },
};

type BloodBankRow = BloodBank & {
  upazila: BloodBankWithRelations["upazila"];
};

const VALID_TYPES: BloodBankType[] = [
  "government",
  "private",
  "hospital_affiliated",
  "ngo",
  "voluntary_org",
];

function isValidType(v: string | undefined): v is BloodBankType {
  return !!v && (VALID_TYPES as string[]).includes(v);
}

export default async function BloodBanksPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    group?: string;
    upazila?: string;
    open24?: string;
    donors?: string;
    provides?: string;
  }>;
}) {
  const sp = await searchParams;
  const supabase = createPublicClient();

  const currentType: BloodBankType | null = isValidType(sp.type)
    ? sp.type
    : null;
  const groupCol = sp.group ? bloodGroupColumn(sp.group) : null;

  const [upazilasRes, listRes, countsRes] = await Promise.all([
    supabase
      .from("upazilas")
      .select("slug, name_bn")
      .order("id")
      .returns<Array<Pick<Upazila, "slug" | "name_bn">>>(),
    (async () => {
      let q = supabase
        .from("blood_banks")
        .select(
          `*, upazila:upazilas!blood_banks_upazila_id_fkey(id, slug, name_bn, name_en)`,
        )
        .eq("status", "active");
      if (currentType) q = q.eq("bank_type", currentType);
      if (groupCol) q = q.eq(groupCol, true);
      if (sp.open24 === "1") q = q.eq("available_24_7", true);
      if (sp.donors === "1") q = q.eq("accepts_donors", true);
      if (sp.provides === "1") q = q.eq("provides_blood", true);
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
        .returns<BloodBankRow[]>();
    })(),
    supabase
      .from("blood_banks")
      .select("bank_type")
      .eq("status", "active")
      .returns<Array<{ bank_type: BloodBankType | null }>>(),
  ]);

  const list = listRes.data ?? [];

  const counts: Record<"all" | BloodBankType, number> = {
    all: countsRes.data?.length ?? 0,
    government: 0,
    private: 0,
    hospital_affiliated: 0,
    ngo: 0,
    voluntary_org: 0,
  };
  (countsRes.data ?? []).forEach((r) => {
    if (r.bank_type) {
      counts[r.bank_type] = (counts[r.bank_type] ?? 0) + 1;
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <header className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">
          রক্ত সংগ্রহ কেন্দ্র — সিরাজগঞ্জ
        </h1>
        <p className="mt-2 text-ink-muted">
          ব্লাড ব্যাংক, হাসপাতাল ও স্বেচ্ছাসেবী রক্তদাতা সংগঠন
        </p>
      </header>

      <BloodGroupFinder />

      <BloodBankTypeTab
        current={currentType ?? "all"}
        counts={counts}
        preservedParams={{
          group: sp.group,
          upazila: sp.upazila,
          open24: sp.open24,
          donors: sp.donors,
          provides: sp.provides,
        }}
      />

      <ActiveFilterChips
        basePath="/blood-banks"
        params={{
          type: sp.type,
          group: sp.group,
          upazila: sp.upazila,
          open24: sp.open24,
          donors: sp.donors,
          provides: sp.provides,
        }}
        labels={[
          {
            key: "group",
            label: sp.group ? `গ্রুপ ${bloodGroupLabel(sp.group)}` : "",
          },
          {
            key: "upazila",
            label:
              (upazilasRes.data ?? []).find((u) => u.slug === sp.upazila)
                ?.name_bn ?? (sp.upazila ?? ""),
          },
          { key: "open24", label: sp.open24 === "1" ? "২৪/৭ খোলা" : "" },
          { key: "donors", label: sp.donors === "1" ? "রক্তদান গ্রহণ" : "" },
          {
            key: "provides",
            label: sp.provides === "1" ? "রক্ত সরবরাহ" : "",
          },
        ]}
      />

      <p className="text-sm text-ink-muted mb-4">
        {currentType
          ? `${bloodBankTypeBn(currentType)} — ${toBanglaDigits(list.length)} টি`
          : `মোট ${toBanglaDigits(list.length)} টি কেন্দ্র`}
        {sp.group ? ` · গ্রুপ ${bloodGroupLabel(sp.group)}` : ""}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
        <aside>
          <BloodBankFilters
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
                {sp.group
                  ? `${bloodGroupLabel(sp.group)} গ্রুপ পাওয়া যাচ্ছে এমন কোন কেন্দ্র এই ফিল্টারে নেই।`
                  : "এই মুহূর্তে কোন রক্ত সংগ্রহ কেন্দ্রের তথ্য নেই।"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {list.map((b) => (
                <BloodBankCard key={b.id} bank={b} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
