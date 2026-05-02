"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Phone, Search as SearchIcon } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { SearchBar } from "@/components/search/SearchBar";
import type { SearchType } from "@/app/api/autocomplete/route";
import { toBanglaDigits, telHref } from "@/lib/format";

type DoctorHit = {
  id: string;
  slug: string;
  name_en: string;
  name_bn: string | null;
  designation: string | null;
  phone: string | null;
};

type HospitalHit = {
  id: string;
  slug: string;
  name_en: string;
  name_bn: string | null;
  type: string | null;
  address_bn: string | null;
  address_en: string;
  phone: string | null;
};

type OfficeHit = {
  id: string;
  slug: string;
  name_en: string;
  name_bn: string | null;
  address_bn: string | null;
  address_en: string;
  phone: string | null;
};

type SpecialtyHit = {
  id: number;
  slug: string;
  name_bn: string;
  name_en: string;
  icon: string | null;
};

type EmergencyHit = {
  id: string;
  name_bn: string | null;
  name_en: string;
  phone: string;
};

type UtilityHit = {
  id: string;
  slug: string;
  name_bn: string | null;
  name_en: string;
  service_type: string;
  hotline: string | null;
  phone: string | null;
};

type AmbulanceHit = {
  id: string;
  slug: string;
  name_bn: string | null;
  name_en: string;
  service_type: string;
  primary_phone: string;
};

type BloodBankHit = {
  id: string;
  slug: string;
  name_bn: string | null;
  name_en: string;
  bank_type: string | null;
  phone: string;
};

type Results = {
  doctors: DoctorHit[];
  hospitals: HospitalHit[];
  offices: OfficeHit[];
  specialties: SpecialtyHit[];
  utilities: UtilityHit[];
  ambulances: AmbulanceHit[];
  bloodBanks: BloodBankHit[];
  emergencies: EmergencyHit[];
};

const EMPTY: Results = {
  doctors: [],
  hospitals: [],
  offices: [],
  specialties: [],
  utilities: [],
  ambulances: [],
  bloodBanks: [],
  emergencies: [],
};

function isValidType(t: string | null): t is SearchType {
  return (
    t === "all" ||
    t === "doctor" ||
    t === "specialty" ||
    t === "hospital" ||
    t === "gov" ||
    t === "utility" ||
    t === "ambulance" ||
    t === "blood_bank" ||
    t === "emergency"
  );
}

export default function SearchPage() {
  const searchParams = useSearchParams();
  const q = (searchParams.get("q") ?? "").trim();
  const rawType = searchParams.get("type");
  const type: SearchType = isValidType(rawType) ? rawType : "all";

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Results>(EMPTY);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!q) {
      setResults(EMPTY);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const safeQ = q
      .slice(0, 100)
      .replace(/[\\%_]/g, (c) => `\\${c}`);
    if (safeQ.length < 2) {
      setResults(EMPTY);
      setLoading(false);
      return;
    }
    const pattern = `%${safeQ}%`;

    const wantsDoctor = type === "all" || type === "doctor";
    const wantsHospital = type === "all" || type === "hospital";
    const wantsOffice = type === "all" || type === "gov";
    const wantsSpecialty = type === "all" || type === "specialty";
    const wantsUtility = type === "all" || type === "utility";
    const wantsAmbulance = type === "all" || type === "ambulance";
    const wantsBloodBank = type === "all" || type === "blood_bank";
    const wantsEmergency = type === "all" || type === "emergency";

    const limit = type === "all" ? 10 : 20;

    Promise.all([
      wantsDoctor
        ? supabase
            .from("doctors")
            .select("id, slug, name_en, name_bn, designation, phone")
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(limit)
            .returns<DoctorHit[]>()
        : Promise.resolve({ data: [] as DoctorHit[], error: null }),
      wantsHospital
        ? supabase
            .from("hospitals")
            .select(
              "id, slug, name_en, name_bn, type, address_bn, address_en, phone",
            )
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(limit)
            .returns<HospitalHit[]>()
        : Promise.resolve({ data: [] as HospitalHit[], error: null }),
      wantsOffice
        ? supabase
            .from("government_offices")
            .select(
              "id, slug, name_en, name_bn, address_bn, address_en, phone",
            )
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(limit)
            .returns<OfficeHit[]>()
        : Promise.resolve({ data: [] as OfficeHit[], error: null }),
      wantsSpecialty
        ? supabase
            .from("specialties")
            .select("id, slug, name_bn, name_en, icon")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(limit)
            .returns<SpecialtyHit[]>()
        : Promise.resolve({ data: [] as SpecialtyHit[], error: null }),
      wantsUtility
        ? supabase
            .from("utility_services")
            .select(
              "id, slug, name_bn, name_en, service_type, hotline, phone",
            )
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(limit)
            .returns<UtilityHit[]>()
        : Promise.resolve({ data: [] as UtilityHit[], error: null }),
      wantsAmbulance
        ? supabase
            .from("ambulance_services")
            .select(
              "id, slug, name_bn, name_en, service_type, primary_phone",
            )
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(limit)
            .returns<AmbulanceHit[]>()
        : Promise.resolve({ data: [] as AmbulanceHit[], error: null }),
      wantsBloodBank
        ? supabase
            .from("blood_banks")
            .select("id, slug, name_bn, name_en, bank_type, phone")
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(limit)
            .returns<BloodBankHit[]>()
        : Promise.resolve({ data: [] as BloodBankHit[], error: null }),
      wantsEmergency
        ? supabase
            .from("emergency_contacts")
            .select("id, name_bn, name_en, phone")
            .eq("status", "active")
            .or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`)
            .limit(limit)
            .returns<EmergencyHit[]>()
        : Promise.resolve({ data: [] as EmergencyHit[], error: null }),
    ])
      .then(([d, h, o, s, u, a, bb, e]) => {
        if (cancelled) return;
        const anyError =
          d.error ||
          h.error ||
          o.error ||
          s.error ||
          u.error ||
          a.error ||
          bb.error ||
          e.error;
        if (anyError) {
          console.error("[search] error:", anyError);
          setError("অনুসন্ধানে সমস্যা হয়েছে");
        }
        setResults({
          doctors: d.data ?? [],
          hospitals: h.data ?? [],
          offices: o.data ?? [],
          specialties: s.data ?? [],
          utilities: u.data ?? [],
          ambulances: a.data ?? [],
          bloodBanks: bb.data ?? [],
          emergencies: e.data ?? [],
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [q, type]);

  const total =
    results.doctors.length +
    results.hospitals.length +
    results.offices.length +
    results.specialties.length +
    results.utilities.length +
    results.ambulances.length +
    results.bloodBanks.length +
    results.emergencies.length;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-10">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink mb-4">
          অনুসন্ধান
        </h1>
        <SearchBar initialQuery={q} initialType={type} autoFocus={!q} />
        {q ? (
          <p className="mt-3 text-ink-muted">
            «{q}» — {toBanglaDigits(total)} টি ফলাফল
          </p>
        ) : null}
      </header>

      {!q ? (
        <div className="bg-surface border border-border rounded-2xl p-10 text-center">
          <SearchIcon
            className="mx-auto h-10 w-10 text-ink-subtle"
            aria-hidden="true"
          />
          <p className="mt-3 text-lg text-ink-muted">অনুসন্ধান করুন</p>
          <p className="mt-1 text-sm text-ink-subtle">
            ডাক্তার, বিশেষজ্ঞ, হাসপাতাল বা সরকারি অফিসের নাম লিখুন
          </p>
        </div>
      ) : loading ? (
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-32 bg-border/30 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-emergency-bg border-l-4 border-emergency rounded-2xl p-5 text-ink">
          {error}
        </div>
      ) : total === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-10 text-center">
          <p className="text-lg text-ink-muted">কোন ফলাফল পাওয়া যায়নি</p>
          <p className="mt-1 text-sm text-ink-subtle">
            অন্য শব্দ দিয়ে আবার চেষ্টা করুন
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {results.specialties.length > 0 ? (
            <section>
              <h2 className="font-display text-2xl font-bold text-ink mb-3">
                বিশেষত্ব ({toBanglaDigits(results.specialties.length)})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.specialties.map((s) => (
                  <HitLink
                    key={s.id}
                    href={`/doctors?specialty=${encodeURIComponent(s.slug)}`}
                    title={`${s.icon ?? "🩺"} ${s.name_bn}`}
                    subtitle="এই বিশেষত্বের ডাক্তার দেখুন"
                  />
                ))}
              </div>
            </section>
          ) : null}

          {results.doctors.length > 0 ? (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-2xl font-bold text-ink">
                  ডাক্তার ({toBanglaDigits(results.doctors.length)})
                </h2>
                {type === "all" ? (
                  <Link
                    href={`/search?q=${encodeURIComponent(q)}&type=doctor`}
                    className="text-sm text-primary hover:underline font-medium"
                  >
                    আরও দেখুন →
                  </Link>
                ) : null}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.doctors.map((d) => (
                  <HitLink
                    key={d.id}
                    href={`/doctors/${d.slug}`}
                    title={d.name_bn ?? d.name_en}
                    subtitle={d.designation ?? d.name_en}
                    phone={d.phone}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {results.hospitals.length > 0 ? (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-2xl font-bold text-ink">
                  হাসপাতাল ({toBanglaDigits(results.hospitals.length)})
                </h2>
                {type === "all" ? (
                  <Link
                    href={`/search?q=${encodeURIComponent(q)}&type=hospital`}
                    className="text-sm text-primary hover:underline font-medium"
                  >
                    আরও দেখুন →
                  </Link>
                ) : null}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.hospitals.map((h) => (
                  <HitLink
                    key={h.id}
                    href={`/hospitals/${h.slug}`}
                    title={h.name_bn ?? h.name_en}
                    subtitle={h.address_bn ?? h.address_en}
                    phone={h.phone}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {results.offices.length > 0 ? (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-2xl font-bold text-ink">
                  সরকারি অফিস ({toBanglaDigits(results.offices.length)})
                </h2>
                {type === "all" ? (
                  <Link
                    href={`/search?q=${encodeURIComponent(q)}&type=gov`}
                    className="text-sm text-primary hover:underline font-medium"
                  >
                    আরও দেখুন →
                  </Link>
                ) : null}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.offices.map((o) => (
                  <HitLink
                    key={o.id}
                    href={`/gov-offices/${o.slug}`}
                    title={o.name_bn ?? o.name_en}
                    subtitle={o.address_bn ?? o.address_en}
                    phone={o.phone}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {results.utilities.length > 0 ? (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-2xl font-bold text-ink">
                  ইউটিলিটি ({toBanglaDigits(results.utilities.length)})
                </h2>
                {type === "all" ? (
                  <Link
                    href={`/search?q=${encodeURIComponent(q)}&type=utility`}
                    className="text-sm text-primary hover:underline font-medium"
                  >
                    আরও দেখুন →
                  </Link>
                ) : null}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.utilities.map((u) => {
                  const typeLabelBn =
                    u.service_type === "electricity"
                      ? "বিদ্যুৎ"
                      : u.service_type === "water"
                        ? "পানি"
                        : u.service_type === "gas"
                          ? "গ্যাস"
                          : u.service_type === "internet"
                            ? "ইন্টারনেট"
                            : u.service_type;
                  return (
                    <HitLink
                      key={u.id}
                      href={`/utilities/${u.slug}`}
                      title={u.name_bn ?? u.name_en}
                      subtitle={typeLabelBn}
                      phone={u.hotline ?? u.phone}
                    />
                  );
                })}
              </div>
            </section>
          ) : null}

          {results.ambulances.length > 0 ? (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-2xl font-bold text-ink">
                  অ্যাম্বুলেন্স ({toBanglaDigits(results.ambulances.length)})
                </h2>
                {type === "all" ? (
                  <Link
                    href={`/search?q=${encodeURIComponent(q)}&type=ambulance`}
                    className="text-sm text-primary hover:underline font-medium"
                  >
                    আরও দেখুন →
                  </Link>
                ) : null}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.ambulances.map((a) => {
                  const typeLabelBn =
                    a.service_type === "government"
                      ? "সরকারি"
                      : a.service_type === "private"
                        ? "বেসরকারি"
                        : a.service_type === "hospital_affiliated"
                          ? "হাসপাতাল ভিত্তিক"
                          : a.service_type === "ngo"
                            ? "এনজিও"
                            : a.service_type;
                  return (
                    <HitLink
                      key={a.id}
                      href={`/ambulance/${a.slug}`}
                      title={a.name_bn ?? a.name_en}
                      subtitle={typeLabelBn}
                      phone={a.primary_phone}
                    />
                  );
                })}
              </div>
            </section>
          ) : null}

          {results.bloodBanks.length > 0 ? (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-display text-2xl font-bold text-ink">
                  রক্ত সংগ্রহ ({toBanglaDigits(results.bloodBanks.length)})
                </h2>
                {type === "all" ? (
                  <Link
                    href={`/search?q=${encodeURIComponent(q)}&type=blood_bank`}
                    className="text-sm text-primary hover:underline font-medium"
                  >
                    আরও দেখুন →
                  </Link>
                ) : null}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.bloodBanks.map((b) => {
                  const typeLabelBn =
                    b.bank_type === "government"
                      ? "সরকারি"
                      : b.bank_type === "private"
                        ? "বেসরকারি"
                        : b.bank_type === "hospital_affiliated"
                          ? "হাসপাতাল ভিত্তিক"
                          : b.bank_type === "ngo"
                            ? "এনজিও"
                            : b.bank_type === "voluntary_org"
                              ? "স্বেচ্ছাসেবী সংগঠন"
                              : null;
                  return (
                    <HitLink
                      key={b.id}
                      href={`/blood-banks/${b.slug}`}
                      title={b.name_bn ?? b.name_en}
                      subtitle={typeLabelBn ?? undefined}
                      phone={b.phone}
                    />
                  );
                })}
              </div>
            </section>
          ) : null}

          {results.emergencies.length > 0 ? (
            <section>
              <h2 className="font-display text-2xl font-bold text-ink mb-3">
                জরুরি নম্বর ({toBanglaDigits(results.emergencies.length)})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.emergencies.map((e) => (
                  <HitLink
                    key={e.id}
                    href="/emergency"
                    title={e.name_bn ?? e.name_en}
                    subtitle={e.phone}
                    phone={e.phone}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}

function HitLink({
  href,
  title,
  subtitle,
  phone,
}: {
  href: string;
  title: string;
  subtitle?: string | null;
  phone?: string | null;
}) {
  return (
    <div className="bg-surface border border-border rounded-xl p-4 transition-all hover:border-primary hover:shadow-sm">
      <Link
        href={href}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg"
      >
        <div className="font-semibold text-ink leading-snug">{title}</div>
        {subtitle ? (
          <div className="text-sm text-ink-muted mt-1 line-clamp-2">
            {subtitle}
          </div>
        ) : null}
      </Link>
      {phone ? (
        <a
          href={telHref(phone)}
          className="mt-3 inline-flex items-center gap-2 text-sm text-primary font-medium hover:underline"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          {phone}
        </a>
      ) : null}
    </div>
  );
}
