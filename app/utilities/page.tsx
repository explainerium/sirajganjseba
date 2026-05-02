import type { Metadata } from "next";
import { createPublicClient } from "@/utils/supabase/public";
import { UtilityServiceCard } from "@/components/utility/UtilityServiceCard";
import { UtilityFilters } from "@/components/utility/UtilityFilters";
import { ServiceTypeTab } from "@/components/utility/ServiceTypeTab";
import { ActiveFilterChips } from "@/components/search/ActiveFilterChips";
import type {
  UtilityService,
  UtilityServiceType,
  UtilityServiceWithRelations,
  Upazila,
} from "@/types/database";
import {
  toBanglaDigits,
  utilityProviderBn,
  utilityServiceBn,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "ইউটিলিটি সেবা",
  description:
    "সিরাজগঞ্জের বিদ্যুৎ, পানি, গ্যাস ও ইন্টারনেট সেবার তথ্য এক জায়গায় — সরকারি, বেসরকারি ও সমবায় প্রোভাইডার।",
  openGraph: {
    title: "ইউটিলিটি সেবা | সিরাজগঞ্জ সেবা",
    description:
      "বিদ্যুৎ, পানি, গ্যাস ও ইন্টারনেট সেবার তথ্য, হটলাইন, অভিযোগ পদ্ধতি ও বিল পরিশোধের উপায়।",
  },
};

type UtilityRow = UtilityService & {
  upazila: UtilityServiceWithRelations["upazila"];
};

const VALID_TYPES: UtilityServiceType[] = [
  "electricity",
  "water",
  "gas",
  "internet",
];

function isValidType(v: string | undefined): v is UtilityServiceType {
  return !!v && (VALID_TYPES as string[]).includes(v);
}

export default async function UtilitiesPage({
  searchParams,
}: {
  searchParams: Promise<{
    type?: string;
    provider?: string;
    upazila?: string;
    open24?: string;
  }>;
}) {
  const sp = await searchParams;
  const supabase = createPublicClient();

  const currentType: UtilityServiceType | null = isValidType(sp.type)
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
        .from("utility_services")
        .select(
          `*, upazila:upazilas!utility_services_upazila_id_fkey(id, slug, name_bn, name_en)`,
        )
        .eq("status", "active");
      if (currentType) q = q.eq("service_type", currentType);
      if (sp.provider) q = q.eq("provider_type", sp.provider);
      if (sp.open24 === "1") q = q.eq("available_24_7", true);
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
        .returns<UtilityRow[]>();
    })(),
    supabase
      .from("utility_services")
      .select("service_type")
      .eq("status", "active")
      .returns<Array<{ service_type: UtilityServiceType }>>(),
  ]);

  const list = listRes.data ?? [];

  const counts: Record<
    "all" | UtilityServiceType,
    number
  > = {
    all: countsRes.data?.length ?? 0,
    electricity: 0,
    water: 0,
    gas: 0,
    internet: 0,
  };
  (countsRes.data ?? []).forEach((r) => {
    counts[r.service_type] = (counts[r.service_type] ?? 0) + 1;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <header className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">
          ইউটিলিটি সেবা — সিরাজগঞ্জ
        </h1>
        <p className="mt-2 text-ink-muted">
          বিদ্যুৎ, পানি, গ্যাস ও ইন্টারনেট সেবার তথ্য
        </p>
      </header>

      <ServiceTypeTab
        current={currentType ?? "all"}
        counts={counts}
        preservedParams={{
          provider: sp.provider,
          upazila: sp.upazila,
          open24: sp.open24,
        }}
      />

      <ActiveFilterChips
        basePath="/utilities"
        params={{
          type: sp.type,
          provider: sp.provider,
          upazila: sp.upazila,
          open24: sp.open24,
        }}
        labels={[
          {
            key: "provider",
            label: sp.provider ? utilityProviderBn(sp.provider) : "",
          },
          {
            key: "upazila",
            label:
              (upazilasRes.data ?? []).find((u) => u.slug === sp.upazila)
                ?.name_bn ?? (sp.upazila ?? ""),
          },
          { key: "open24", label: sp.open24 === "1" ? "২৪/৭ খোলা" : "" },
        ]}
      />

      <p className="text-sm text-ink-muted mb-4">
        {currentType
          ? `${utilityServiceBn(currentType)} — ${toBanglaDigits(list.length)} টি সেবা`
          : `মোট ${toBanglaDigits(list.length)} টি সেবা`}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-8">
        <aside>
          <UtilityFilters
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
                  ? `${utilityServiceBn(currentType)} সেবার তথ্য শীঘ্রই যোগ করা হবে।`
                  : "এই মুহূর্তে কোন ইউটিলিটি সেবার তথ্য নেই।"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {list.map((s) => (
                <UtilityServiceCard key={s.id} service={s} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
