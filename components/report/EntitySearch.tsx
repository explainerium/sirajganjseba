"use client";

import { ArrowLeft, Loader2, Search as SearchIcon, SearchX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { ReportEntity } from "@/components/report/ReportTypeSelector";

export type EntityHit = {
  id: string;
  name: string;
  sublabel: string | null;
};

const PLACEHOLDER: Record<ReportEntity, string> = {
  doctor: "ডাক্তারের নাম লিখুন...",
  hospital: "হাসপাতালের নাম...",
  gov_office: "অফিসের নাম বা ধরন...",
  utility: "বিদ্যুৎ অফিস, ইন্টারনেট প্রোভাইডার...",
  ambulance: "অ্যাম্বুলেন্স সেবার নাম...",
  blood_bank: "ব্লাড ব্যাংক, রক্তদাতা সংগঠন...",
  emergency: "সেবার নাম...",
};

const TYPE_LABEL: Record<ReportEntity, string> = {
  doctor: "ডাক্তার",
  hospital: "হাসপাতাল",
  gov_office: "সরকারি অফিস",
  utility: "ইউটিলিটি সেবা",
  ambulance: "অ্যাম্বুলেন্স",
  blood_bank: "রক্ত সংগ্রহ",
  emergency: "জরুরি নম্বর",
};

type Props = {
  entityType: ReportEntity;
  onBack: () => void;
  onSelect: (hit: EntityHit) => void;
};

export function EntitySearch({ entityType, onBack, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<EntityHit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }
    let cancelled = false;
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      const supabase = createClient();
      const safeQ = q
        .slice(0, 100)
        .replace(/[\\%_]/g, (c) => `\\${c}`);
      if (safeQ.length < 2) {
        setResults([]);
        setLoading(false);
        return;
      }
      const pattern = `%${safeQ}%`;
      try {
        let hits: EntityHit[] = [];
        if (entityType === "doctor") {
          const { data, error } = await supabase
            .from("doctors")
            .select(
              "id, name_en, name_bn, designation, specialty:specialties!doctors_specialty_id_fkey(name_bn)",
            )
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(8);
          if (error) throw error;
          hits = (data ?? []).map((d) => {
            const spec = (d as unknown as { specialty: { name_bn: string } | null })
              .specialty;
            return {
              id: d.id as string,
              name: (d.name_bn as string) ?? (d.name_en as string),
              sublabel:
                spec?.name_bn ?? (d.designation as string | null) ?? null,
            };
          });
        } else if (entityType === "hospital") {
          const { data, error } = await supabase
            .from("hospitals")
            .select("id, name_en, name_bn, type, address_bn, address_en")
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(8);
          if (error) throw error;
          hits = (data ?? []).map((h) => ({
            id: h.id as string,
            name: (h.name_bn as string) ?? (h.name_en as string),
            sublabel:
              (h.address_bn as string) ??
              (h.address_en as string) ??
              (h.type as string) ??
              null,
          }));
        } else if (entityType === "gov_office") {
          const { data, error } = await supabase
            .from("government_offices")
            .select(
              "id, name_en, name_bn, category:office_categories!government_offices_category_id_fkey(name_bn)",
            )
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(8);
          if (error) throw error;
          hits = (data ?? []).map((o) => {
            const cat = (o as unknown as { category: { name_bn: string } | null })
              .category;
            return {
              id: o.id as string,
              name: (o.name_bn as string) ?? (o.name_en as string),
              sublabel: cat?.name_bn ?? null,
            };
          });
        } else if (entityType === "utility") {
          const { data, error } = await supabase
            .from("utility_services")
            .select("id, name_en, name_bn, service_type, hotline")
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(8);
          if (error) throw error;
          const typeLabel: Record<string, string> = {
            electricity: "বিদ্যুৎ",
            water: "পানি",
            gas: "গ্যাস",
            internet: "ইন্টারনেট",
          };
          hits = (data ?? []).map((u) => ({
            id: u.id as string,
            name: (u.name_bn as string) ?? (u.name_en as string),
            sublabel:
              typeLabel[u.service_type as string] ??
              (u.hotline as string | null) ??
              null,
          }));
        } else if (entityType === "ambulance") {
          const { data, error } = await supabase
            .from("ambulance_services")
            .select("id, name_en, name_bn, service_type, primary_phone")
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(8);
          if (error) throw error;
          const typeLabel: Record<string, string> = {
            government: "সরকারি",
            private: "বেসরকারি",
            hospital_affiliated: "হাসপাতাল ভিত্তিক",
            ngo: "এনজিও",
          };
          hits = (data ?? []).map((a) => ({
            id: a.id as string,
            name: (a.name_bn as string) ?? (a.name_en as string),
            sublabel:
              typeLabel[a.service_type as string] ??
              (a.primary_phone as string | null) ??
              null,
          }));
        } else if (entityType === "blood_bank") {
          const { data, error } = await supabase
            .from("blood_banks")
            .select("id, name_en, name_bn, bank_type, phone")
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(8);
          if (error) throw error;
          const typeLabel: Record<string, string> = {
            government: "সরকারি",
            private: "বেসরকারি",
            hospital_affiliated: "হাসপাতাল ভিত্তিক",
            ngo: "এনজিও",
            voluntary_org: "স্বেচ্ছাসেবী সংগঠন",
          };
          hits = (data ?? []).map((b) => ({
            id: b.id as string,
            name: (b.name_bn as string) ?? (b.name_en as string),
            sublabel:
              typeLabel[b.bank_type as string] ??
              (b.phone as string | null) ??
              null,
          }));
        } else {
          const { data, error } = await supabase
            .from("emergency_contacts")
            .select("id, name_en, name_bn, phone")
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(8);
          if (error) throw error;
          hits = (data ?? []).map((e) => ({
            id: e.id as string,
            name: (e.name_bn as string) ?? (e.name_en as string),
            sublabel: e.phone as string,
          }));
        }
        if (!cancelled) setResults(hits);
      } catch (e) {
        if (!cancelled && (e as Error).name !== "AbortError") {
          console.error("[EntitySearch] error:", e);
          setError("অনুসন্ধানে সমস্যা হয়েছে");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [query, entityType]);

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-primary mb-3"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        পিছনে যান
      </button>
      <div className="text-xs text-ink-subtle uppercase tracking-wide mb-1">
        ধরন: {TYPE_LABEL[entityType]}
      </div>
      <h2 className="font-display text-2xl font-bold text-ink">
        কোন {TYPE_LABEL[entityType]} এর কথা বলছেন?
      </h2>
      <p className="text-ink-muted mt-1 mb-5">
        নাম লিখে খুঁজুন, তারপর তালিকা থেকে বেছে নিন।
      </p>

      <div className="relative">
        <SearchIcon
          className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-ink-subtle pointer-events-none"
          aria-hidden="true"
        />
        <label htmlFor="report-entity-search" className="sr-only">
          খুঁজুন
        </label>
        <input
          id="report-entity-search"
          ref={inputRef}
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={PLACEHOLDER[entityType]}
          className="w-full min-h-[56px] pl-12 pr-12 rounded-2xl bg-surface border border-border text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
        />
        {loading ? (
          <Loader2
            className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle animate-spin"
            aria-hidden="true"
          />
        ) : null}
      </div>

      <div className="mt-4">
        {query.trim().length < 2 ? (
          <p className="text-sm text-ink-subtle text-center py-8">
            অনুসন্ধান শুরু করতে কমপক্ষে ২ অক্ষর লিখুন।
          </p>
        ) : error ? (
          <div className="rounded-xl border-l-4 border-emergency bg-emergency-bg px-4 py-3 text-sm text-ink">
            {error}
          </div>
        ) : results.length === 0 && !loading ? (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center">
            <SearchX
              className="mx-auto h-8 w-8 text-ink-subtle"
              aria-hidden="true"
            />
            <p className="mt-2 text-sm text-ink-muted">কোন মিল পাওয়া যায়নি</p>
          </div>
        ) : (
          <ul className="bg-surface border border-border rounded-2xl overflow-hidden divide-y divide-border">
            {results.map((hit) => (
              <li key={hit.id}>
                <button
                  type="button"
                  onClick={() => onSelect(hit)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-primary-50 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-ink truncate">
                      {hit.name}
                    </div>
                    {hit.sublabel ? (
                      <div className="text-xs text-ink-subtle truncate">
                        {hit.sublabel}
                      </div>
                    ) : null}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
