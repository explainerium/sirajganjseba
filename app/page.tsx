import Link from "next/link";
import { createPublicClient } from "@/utils/supabase/public";
import { SearchBar } from "@/components/search/SearchBar";
import { EmergencyCallCard } from "@/components/emergency/EmergencyCallCard";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import {
  CATEGORY_CARDS,
  NATIONAL_EMERGENCY,
  SITE_NAME_BN,
  SITE_TAGLINE_BN,
} from "@/lib/constants";
import {
  toBanglaDigits,
  utilityServiceBn,
  utilityServiceIcon,
} from "@/lib/format";
import { getVisibleSections, type PageSectionRow } from "@/lib/page-sections";
import { getPublicSettings } from "@/lib/settings";
import type { EmergencyContact, Specialty } from "@/types/database";

const HOMEPAGE_FALLBACK_SECTIONS: PageSectionRow[] = [
  "hero",
  "critical_emergency_grid",
  "category_cards",
  "specialties",
  "emergency_numbers",
  "utility_hotlines",
  "how_it_works",
  "report_cta",
].map((key, i) => ({
  id: -(i + 1),
  page_key: "homepage",
  section_key: key,
  section_label_bn: key,
  section_label_en: null,
  is_visible: true,
  display_order: i + 1,
  custom_settings: null,
}));

export default async function HomePage() {
  const supabase = createPublicClient();

  const [
    specialtyRes,
    emergencyRes,
    doctorCountRes,
    hospitalCountRes,
    hotlinesRes,
    sections,
    settings,
  ] = await Promise.all([
    supabase
      .from("specialties")
      .select("id, slug, name_en, name_bn, icon, sort_order, created_at")
      .order("sort_order", { ascending: true })
      .returns<Specialty[]>(),
    supabase
      .from("emergency_contacts")
      .select(
        "id, service_type, name_en, name_bn, phone, available_24_7, sort_order, coverage_area_bn, is_national",
      )
      .eq("status", "active")
      .order("sort_order", { ascending: true })
      .limit(10)
      .returns<EmergencyContact[]>(),
    supabase
      .from("doctors")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("hospitals")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("utility_services")
      .select("id, slug, name_bn, name_en, service_type, hotline")
      .eq("status", "active")
      .eq("available_24_7", true)
      .not("hotline", "is", null)
      .order("service_type")
      .returns<
        Array<{
          id: string;
          slug: string;
          name_bn: string | null;
          name_en: string;
          service_type: string;
          hotline: string;
        }>
      >(),
    getVisibleSections("homepage"),
    getPublicSettings(),
  ]);

  if (specialtyRes.error) {
    console.error("[home] specialties fetch failed:", specialtyRes.error);
  }
  if (emergencyRes.error) {
    console.error("[home] emergency fetch failed:", emergencyRes.error);
  }

  const specialties = specialtyRes.data ?? [];
  const emergencies = emergencyRes.data ?? [];
  const specialtiesFailed = !!specialtyRes.error;
  const emergenciesFailed = !!emergencyRes.error;
  const doctorCount = doctorCountRes.count ?? 0;
  const hospitalCount = hospitalCountRes.count ?? 0;
  const showTrustIndicators = settings.show_trust_indicators !== false;

  const siteName =
    typeof settings.site_name_bn === "string"
      ? settings.site_name_bn
      : SITE_NAME_BN;
  const tagline =
    typeof settings.site_tagline_bn === "string"
      ? settings.site_tagline_bn
      : SITE_TAGLINE_BN;
  const emergencyHotline =
    typeof settings.emergency_hotline === "string" && settings.emergency_hotline
      ? settings.emergency_hotline
      : NATIONAL_EMERGENCY;
  const ambulanceNumber =
    typeof settings.ambulance_number === "string" && settings.ambulance_number
      ? settings.ambulance_number
      : "199";
  const fireNumber =
    typeof settings.fire_number === "string" && settings.fire_number
      ? settings.fire_number
      : "102";

  // De-dupe hotlines
  const hotlineMap = new Map<
    string,
    { hotline: string; service_type: string; slug: string; name: string }
  >();
  (hotlinesRes.data ?? []).forEach((h) => {
    if (!hotlineMap.has(h.hotline)) {
      hotlineMap.set(h.hotline, {
        hotline: h.hotline,
        service_type: h.service_type,
        slug: h.slug,
        name: h.name_bn ?? h.name_en,
      });
    }
  });
  const hotlines = Array.from(hotlineMap.values());

  function renderSection(key: string) {
    switch (key) {
      case "hero":
        return (
          <section key="hero" className="py-16 md:py-24 px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="font-display text-5xl md:text-7xl font-bold text-primary tracking-tight leading-tight">
                {siteName}
              </h1>
              <p className="mt-4 text-lg md:text-xl text-ink-muted">
                {tagline}
              </p>
              <div className="mt-10 max-w-[600px] mx-auto">
                <SearchBar />
              </div>
              {showTrustIndicators ? (
                <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-ink-muted">
                  <li className="inline-flex items-center gap-1.5">
                    <span className="font-display font-bold text-primary">
                      {toBanglaDigits(doctorCount)}+
                    </span>
                    ডাক্তার
                  </li>
                  <li aria-hidden="true" className="text-ink-subtle/50">
                    ·
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <span className="font-display font-bold text-primary">
                      {toBanglaDigits(hospitalCount)}+
                    </span>
                    হাসপাতাল
                  </li>
                  <li aria-hidden="true" className="text-ink-subtle/50">
                    ·
                  </li>
                  <li className="inline-flex items-center gap-1.5">
                    <span className="font-display font-bold text-success">১০০%</span>
                    বিনামূল্যে
                  </li>
                </ul>
              ) : null}
            </div>
          </section>
        );

      case "critical_emergency_grid":
        return (
          <section
            key="critical_emergency_grid"
            className="px-4"
            aria-label="জরুরি সেবা"
          >
            <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
              <a
                href={`tel:${emergencyHotline}`}
                aria-label={`জাতীয় জরুরি সেবায় কল করুন ${emergencyHotline}`}
                className="group bg-emergency text-white rounded-2xl p-4 md:p-5 text-center shadow-sm hover:brightness-110 transition-all min-h-[120px] flex flex-col items-center justify-center"
              >
                <div className="text-2xl md:text-3xl" aria-hidden="true">🚨</div>
                <div className="mt-1 text-xs md:text-sm uppercase tracking-wide opacity-90">
                  জাতীয় জরুরি
                </div>
                <div className="font-display text-3xl md:text-4xl font-bold mt-0.5">
                  {emergencyHotline}
                </div>
              </a>
              <a
                href={`tel:${ambulanceNumber}`}
                aria-label={`অ্যাম্বুলেন্স সেবায় কল করুন ${ambulanceNumber}`}
                className="group bg-emergency text-white rounded-2xl p-4 md:p-5 text-center shadow-sm hover:brightness-110 transition-all min-h-[120px] flex flex-col items-center justify-center"
              >
                <div className="text-2xl md:text-3xl" aria-hidden="true">🚑</div>
                <div className="mt-1 text-xs md:text-sm uppercase tracking-wide opacity-90">
                  অ্যাম্বুলেন্স
                </div>
                <div className="font-display text-3xl md:text-4xl font-bold mt-0.5">
                  {ambulanceNumber}
                </div>
              </a>
              <a
                href={`tel:${fireNumber}`}
                aria-label={`ফায়ার সার্ভিসে কল করুন ${fireNumber}`}
                className="group bg-amber-500 text-white rounded-2xl p-4 md:p-5 text-center shadow-sm hover:brightness-110 transition-all min-h-[120px] flex flex-col items-center justify-center"
              >
                <div className="text-2xl md:text-3xl" aria-hidden="true">🔥</div>
                <div className="mt-1 text-xs md:text-sm uppercase tracking-wide opacity-90">
                  ফায়ার সার্ভিস
                </div>
                <div className="font-display text-3xl md:text-4xl font-bold mt-0.5">
                  {fireNumber}
                </div>
              </a>
              <Link
                href="/blood-banks"
                aria-label="রক্ত সংগ্রহ কেন্দ্র খুঁজুন"
                className="group bg-rose-600 text-white rounded-2xl p-4 md:p-5 text-center shadow-sm hover:brightness-110 transition-all min-h-[120px] flex flex-col items-center justify-center"
              >
                <div className="text-2xl md:text-3xl" aria-hidden="true">🩸</div>
                <div className="mt-1 text-xs md:text-sm uppercase tracking-wide opacity-90">
                  রক্ত প্রয়োজন?
                </div>
                <div className="font-display text-base md:text-lg font-bold mt-1">
                  ব্লাড ব্যাংক খুঁজুন →
                </div>
              </Link>
            </div>
          </section>
        );

      case "category_cards":
        return (
          <section key="category_cards" className="px-4 mt-16">
            <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
              {CATEGORY_CARDS.map((card) => (
                <Link
                  key={card.href}
                  href={card.href}
                  className="group bg-surface border border-border rounded-2xl p-6 transition-all hover:border-primary hover:scale-[1.02] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="text-4xl" aria-hidden="true">
                    {card.emoji}
                  </div>
                  <div className="mt-3 font-bangla text-lg font-semibold text-ink">
                    {card.labelBn}
                  </div>
                  <div className="text-xs text-ink-subtle mt-1">{card.labelEn}</div>
                  <div className="text-xs text-ink-muted mt-2">{card.descBn}</div>
                </Link>
              ))}
            </div>
          </section>
        );

      case "specialties":
        return (
          <section key="specialties" className="px-4 mt-20">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-ink">
                  বিশেষজ্ঞ ডাক্তার খুঁজুন
                </h2>
                <p className="mt-2 text-ink-muted">
                  আপনার প্রয়োজনীয় বিশেষজ্ঞ খুঁজে নিন
                </p>
              </div>
              {specialtiesFailed ? (
                <p className="text-center text-ink-muted">তথ্য লোড হচ্ছে...</p>
              ) : specialties.length === 0 ? (
                <p className="text-center text-ink-muted">
                  শীঘ্রই বিশেষত্বসমূহ যোগ করা হবে।
                </p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {specialties.map((s) => (
                    <Link
                      key={s.id}
                      href={`/doctors?specialty=${encodeURIComponent(s.slug)}`}
                      className="group bg-surface border border-border rounded-xl p-4 text-center transition-all hover:border-primary hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <div className="text-2xl" aria-hidden="true">
                        {s.icon ?? "🩺"}
                      </div>
                      <div className="mt-2 text-sm font-medium text-ink leading-snug">
                        {s.name_bn}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        );

      case "emergency_numbers":
        return (
          <section key="emergency_numbers" className="px-4 mt-20">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-ink">
                  জরুরি নম্বরসমূহ
                </h2>
                <p className="mt-2 text-ink-muted">সরাসরি ট্যাপ করে কল করুন</p>
              </div>
              {emergenciesFailed ? (
                <p className="text-center text-ink-muted">তথ্য লোড হচ্ছে...</p>
              ) : emergencies.length === 0 ? (
                <p className="text-center text-ink-muted">
                  শীঘ্রই জরুরি নম্বরসমূহ যোগ করা হবে।
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {emergencies.map((c) => (
                      <EmergencyCallCard key={c.id} contact={c} />
                    ))}
                  </div>
                  <div className="text-center mt-6">
                    <Link
                      href="/emergency"
                      className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
                    >
                      সকল জরুরি নম্বর দেখুন →
                    </Link>
                  </div>
                </>
              )}
            </div>
          </section>
        );

      case "utility_hotlines":
        if (hotlines.length === 0) return null;
        return (
          <section key="utility_hotlines" className="px-4 mt-20">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-ink">
                  প্রয়োজনীয় হটলাইন
                </h2>
                <p className="mt-2 text-ink-muted">
                  বিদ্যুৎ, গ্যাস ও অন্যান্য জরুরি সেবার ২৪/৭ হটলাইন
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {hotlines.map((h) => (
                  <Link
                    key={`${h.service_type}-${h.hotline}`}
                    href={`/utilities/${h.slug}`}
                    className="block bg-surface border border-border rounded-xl p-5 transition-all hover:border-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase tracking-wide text-ink-subtle">
                          <span aria-hidden="true">
                            {utilityServiceIcon(h.service_type)}
                          </span>{" "}
                          {utilityServiceBn(h.service_type)}
                        </div>
                        <div className="mt-1 font-semibold text-base text-ink leading-snug truncate">
                          {h.name}
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] uppercase tracking-wide bg-success/10 text-success font-semibold px-2 py-0.5 rounded-full">
                        24/7
                      </span>
                    </div>
                    <span className="mt-3 font-display text-4xl font-bold text-primary tracking-tight inline-block">
                      {h.hotline}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case "how_it_works":
        return (
          <section key="how_it_works" className="px-4 mt-24">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="font-display text-3xl md:text-4xl font-bold text-ink">
                  কিভাবে ব্যবহার করবেন
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { num: "১", title: "খুঁজুন", desc: "সেবার নাম লিখে খুঁজুন" },
                  { num: "২", title: "বেছে নিন", desc: "আপনার কাছাকাছি সেবা দেখুন" },
                  { num: "৩", title: "যোগাযোগ করুন", desc: "সরাসরি কল করুন বা ভিজিট করুন" },
                ].map((step) => (
                  <div
                    key={step.num}
                    className="bg-surface border border-border rounded-2xl p-6 text-center"
                  >
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary-50 text-primary font-display text-2xl font-bold">
                      {step.num}
                    </div>
                    <div className="mt-4 text-xl font-semibold text-ink">
                      {step.title}
                    </div>
                    <div className="mt-1 text-ink-muted">{step.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case "report_cta":
        return (
          <section key="report_cta" className="px-4 mt-20 mb-4">
            <div className="max-w-4xl mx-auto bg-primary-50 rounded-2xl p-8 md:p-10 text-center">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-primary-dark">
                কোন তথ্য ভুল দেখছেন?
              </h2>
              <p className="mt-2 text-ink-muted">
                সঠিক তথ্য জানাতে আমাদের সাহায্য করুন
              </p>
              <Link
                href="/report"
                className="mt-6 inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold text-base px-6 py-3 min-h-[48px] rounded-xl hover:bg-primary-light transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                আমাদের জানান
              </Link>
            </div>
          </section>
        );

      default:
        return null;
    }
  }

  const sectionsToRender =
    sections.length > 0 ? sections : HOMEPAGE_FALLBACK_SECTIONS;

  return (
    <>
      {sectionsToRender.map((s) => renderSection(s.section_key))}
      <ScrollToTop />
    </>
  );
}
