import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity,
  Heart,
  MessageCircle,
  Phone,
  Snowflake,
  Wind,
} from "lucide-react";
import { createPublicClient } from "@/utils/supabase/public";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ShareButton } from "@/components/layout/ShareButton";
import { ReportButton } from "@/components/report/ReportButton";
import { AmbulanceCard } from "@/components/ambulance/AmbulanceCard";
import type {
  AmbulanceService,
  AmbulanceServiceWithRelations,
  Hospital,
} from "@/types/database";
import {
  ambulanceCategoryBn,
  ambulanceServiceBn,
  ambulanceServiceIcon,
  formatRelative,
  priceRangeBn,
  telHref,
  toBanglaDigits,
} from "@/lib/format";

type AmbulanceRow = AmbulanceService & {
  upazila: AmbulanceServiceWithRelations["upazila"];
  affiliated_hospital: AmbulanceServiceWithRelations["affiliated_hospital"];
};

const TYPE_ACCENT: Record<string, string> = {
  government: "bg-amber-50 text-amber-700 ring-amber-100",
  private: "bg-sky-50 text-sky-700 ring-sky-100",
  hospital_affiliated: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  ngo: "bg-rose-50 text-rose-700 ring-rose-100",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("ambulance_services")
    .select("name_bn, name_en, service_type, coverage_area_bn, base_address_bn, base_address_en")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return { title: "অ্যাম্বুলেন্স সেবা পাওয়া যায়নি" };
  const name = data.name_bn ?? data.name_en;
  const typeBn = ambulanceServiceBn(data.service_type as string);
  const description =
    (data.coverage_area_bn as string | null) ??
    (data.base_address_bn as string | null) ??
    (data.base_address_en as string | null) ??
    `${name} — সিরাজগঞ্জের ${typeBn} অ্যাম্বুলেন্স সেবা।`;
  const title = `${name} — অ্যাম্বুলেন্স`;
  const url = `/ambulance/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      locale: "bn_BD",
    },
    twitter: { card: "summary", title, description },
  };
}

export default async function AmbulanceProfile({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createPublicClient();

  const { data: row } = await supabase
    .from("ambulance_services")
    .select(
      `*,
       upazila:upazilas!ambulance_services_upazila_id_fkey(id, slug, name_bn, name_en),
       affiliated_hospital:hospitals!ambulance_services_affiliated_hospital_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle<AmbulanceRow>();

  if (!row) notFound();

  const name = row.name_bn ?? row.name_en;
  const accent = TYPE_ACCENT[row.service_type] ?? TYPE_ACCENT.private;
  const price = priceRangeBn(row.price_range_min, row.price_range_max);

  const { data: related } = await supabase
    .from("ambulance_services")
    .select(
      `*, upazila:upazilas!ambulance_services_upazila_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("status", "active")
    .neq("id", row.id)
    .eq("service_type", row.service_type)
    .limit(3)
    .returns<AmbulanceRow[]>();

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
      <Breadcrumbs
        items={[
          { name: "অ্যাম্বুলেন্স", href: "/ambulance" },
          { name, href: `/ambulance/${row.slug}` },
        ]}
      />

      {/* Hero with prominent phone */}
      <section className="mt-4 bg-emergency-bg border-l-4 border-emergency rounded-2xl p-6 md:p-8">
        <div className="flex items-start gap-3 flex-wrap">
          <div
            className={`shrink-0 w-14 h-14 rounded-full ring-1 flex items-center justify-center text-3xl ${accent}`}
            aria-hidden="true"
          >
            🚑
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10px] uppercase font-semibold tracking-wide px-2 py-0.5 rounded-full ring-1 ${accent}`}
              >
                <span aria-hidden="true">
                  {ambulanceServiceIcon(row.service_type)}
                </span>{" "}
                {ambulanceServiceBn(row.service_type)}
              </span>
              {row.ambulance_category ? (
                <span className="text-[10px] uppercase tracking-wide bg-primary-50 text-primary font-semibold px-2 py-0.5 rounded-full">
                  {ambulanceCategoryBn(row.ambulance_category)}
                </span>
              ) : null}
              {row.is_verified ? (
                <span className="text-[10px] uppercase tracking-wide bg-success/10 text-success font-semibold px-2 py-0.5 rounded-full">
                  ✓ যাচাইকৃত
                </span>
              ) : null}
              {row.available_24_7 ? (
                <span className="text-[10px] uppercase tracking-wide bg-success/10 text-success font-semibold px-2 py-0.5 rounded-full">
                  ২৪/৭
                </span>
              ) : null}
            </div>
            <h1 className="mt-2 font-display text-2xl md:text-4xl font-bold text-ink leading-tight">
              {name}
            </h1>
            <p className="text-sm text-ink-muted">{row.name_en}</p>
          </div>
        </div>

        <a
          href={telHref(row.primary_phone)}
          aria-label={`${name} কে কল করুন ${row.primary_phone}`}
          className="mt-6 w-full md:w-auto inline-flex items-center justify-center gap-3 bg-emergency text-white font-bold text-3xl md:text-4xl px-8 py-4 min-h-[64px] rounded-2xl shadow-sm hover:brightness-110 transition-all"
        >
          <Phone className="h-7 w-7" aria-hidden="true" />
          {row.primary_phone}
        </a>

        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          {row.alternate_phone ? (
            <a
              href={telHref(row.alternate_phone)}
              className="inline-flex items-center gap-1.5 text-ink-muted hover:text-primary"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              বিকল্প: {row.alternate_phone}
            </a>
          ) : null}
          {row.whatsapp ? (
            <a
              href={`https://wa.me/${row.whatsapp.replace(/[^+\d]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-700 hover:underline"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          ) : null}
        </div>
      </section>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {price ? (
          <div className="bg-surface border border-border rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wide text-ink-subtle">
              মূল্য
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-ink">
              {price}
            </div>
            {row.price_note_bn ? (
              <p className="mt-2 text-sm text-ink-muted">{row.price_note_bn}</p>
            ) : null}
          </div>
        ) : null}

        {row.coverage_area_bn ? (
          <div className="bg-surface border border-border rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wide text-ink-subtle">
              কভারেজ এলাকা
            </div>
            <div className="mt-1 text-base text-ink">📍 {row.coverage_area_bn}</div>
            {row.upazila ? (
              <span className="mt-2 inline-flex text-[11px] bg-primary-50 text-primary px-2 py-0.5 rounded-full">
                {row.upazila.name_bn}
              </span>
            ) : null}
            {row.covers_long_distance ? (
              <p className="mt-2 text-xs text-ink-muted">
                ✓ দীর্ঘ দূরত্বের ট্রিপ উপলব্ধ
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Features */}
      <section className="mt-6 bg-surface border border-border rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-ink mb-3">
          সুবিধা ও সরঞ্জাম
        </h2>
        <ul className="grid grid-cols-2 md:grid-cols-3 gap-3 text-sm">
          <Feature
            on={row.has_oxygen}
            icon={<Wind className="h-4 w-4" aria-hidden="true" />}
            label="অক্সিজেন"
          />
          <Feature
            on={row.has_ventilator}
            icon={<Activity className="h-4 w-4" aria-hidden="true" />}
            label="ভেন্টিলেটর"
          />
          <Feature
            on={row.has_defibrillator}
            icon={<Heart className="h-4 w-4" aria-hidden="true" />}
            label="ডিফিব্রিলেটর"
          />
          <Feature on={row.has_ac} icon={<span aria-hidden="true">❄</span>} label="এসি" />
          <Feature
            on={row.has_freezing}
            icon={<Snowflake className="h-4 w-4" aria-hidden="true" />}
            label="ফ্রিজিং"
          />
          <Feature
            on={row.trained_staff}
            icon={<span aria-hidden="true">👨‍⚕️</span>}
            label="প্রশিক্ষিত স্টাফ"
          />
        </ul>
        {row.response_time_minutes ? (
          <p className="mt-3 text-sm text-ink-muted">
            ⏱ গড় সাড়া দেওয়ার সময়: {toBanglaDigits(row.response_time_minutes)} মিনিট
          </p>
        ) : null}
      </section>

      {/* Affiliated hospital */}
      {row.affiliated_hospital || row.affiliated_hospital_name ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wide text-ink-subtle">
            সংযুক্ত হাসপাতাল
          </div>
          {row.affiliated_hospital ? (
            <Link
              href={`/hospitals/${row.affiliated_hospital.slug}`}
              className="mt-1 inline-flex items-center gap-2 text-primary font-semibold hover:underline"
            >
              🏥 {row.affiliated_hospital.name_bn ?? row.affiliated_hospital.name_en}
            </Link>
          ) : (
            <p className="mt-1 text-base text-ink">
              🏥 {row.affiliated_hospital_name}
            </p>
          )}
        </section>
      ) : null}

      {/* Address */}
      {row.base_address_bn || row.base_address_en ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wide text-ink-subtle">
            ঠিকানা
          </div>
          <p className="mt-1 text-base text-ink">
            {row.base_address_bn ?? row.base_address_en}
          </p>
        </section>
      ) : null}

      {/* Actions */}
      <div className="mt-6 flex items-center justify-between flex-wrap gap-3">
        <p className="text-xs text-ink-subtle">
          সর্বশেষ আপডেট: {formatRelative(row.updated_at)}
        </p>
        <div className="flex items-center gap-2">
          <ShareButton title={name} />
          <ReportButton
            entityType="ambulance"
            entityId={row.id}
            entityName={name}
          />
        </div>
      </div>

      {/* Related */}
      {(related ?? []).length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-ink mb-4">
            সম্পর্কিত অ্যাম্বুলেন্স
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {(related ?? []).map((s) => (
              <AmbulanceCard key={s.id} service={s} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Feature({
  on,
  icon,
  label,
}: {
  on: boolean;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <li
      className={`flex items-center gap-2 px-3 py-2 rounded-xl border ${
        on
          ? "border-success/30 bg-success/5 text-ink"
          : "border-border bg-neutral-50 text-ink-subtle line-through"
      }`}
    >
      <span className={on ? "text-success" : "text-ink-subtle"}>{icon}</span>
      {label}
    </li>
  );
}
