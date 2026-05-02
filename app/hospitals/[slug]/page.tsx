import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, Siren, AlertTriangle } from "lucide-react";
import { createPublicClient } from "@/utils/supabase/public";
import { ReportButton } from "@/components/report/ReportButton";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ShareButton } from "@/components/layout/ShareButton";
import { SchemaMarkup } from "@/components/seo/SchemaMarkup";
import type { Hospital, HospitalWithRelations } from "@/types/database";
import {
  dayBn,
  formatRelative,
  hospitalTypeBn,
  hoursFor,
  ORDERED_DAYS,
  telHref,
  toBanglaDigits,
} from "@/lib/format";

type HospitalRow = Hospital & {
  upazila: HospitalWithRelations["upazila"];
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("hospitals")
    .select("name_bn, name_en, address_bn, address_en, type")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return { title: "হাসপাতাল পাওয়া যায়নি" };
  const name = data.name_bn ?? data.name_en;
  const typeBn = data.type ? hospitalTypeBn(data.type) : "হাসপাতাল";
  const description =
    data.address_bn ??
    data.address_en ??
    `${name} — সিরাজগঞ্জের ${typeBn}, যোগাযোগ ও অবস্থানের তথ্য।`;
  const title = `${name} — ${typeBn}`;
  const url = `/hospitals/${slug}`;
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

export default async function HospitalProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createPublicClient();

  const { data: hospital } = await supabase
    .from("hospitals")
    .select(
      `*,
       upazila:upazilas!hospitals_upazila_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("slug", slug)
    .maybeSingle<HospitalRow>();

  if (!hospital) notFound();

  const name = hospital.name_bn ?? hospital.name_en;
  const address = hospital.address_bn ?? hospital.address_en;
  const hours = hospital.operating_hours ?? null;

  const crumbs = [
    { name: "হোম", href: "/" },
    { name: "হাসপাতাল", href: "/hospitals" },
    ...(hospital.type
      ? [
          {
            name: hospitalTypeBn(hospital.type),
            href: `/hospitals?type=${encodeURIComponent(hospital.type)}`,
          },
        ]
      : []),
    { name, href: `/hospitals/${hospital.slug}` },
  ];

  const openingHours = hours
    ? Object.entries(hours)
        .filter(([, v]) => v && v !== "closed")
        .map(([day, v]) => `${day} ${v}`)
    : null;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-10">
      <Breadcrumbs items={crumbs} />
      {/* Hero */}
      <section className="bg-surface border border-border rounded-2xl p-6 md:p-8">
        <div className="flex flex-wrap gap-2 mb-3">
          {hospital.type ? (
            <span className="inline-flex items-center text-xs font-medium bg-primary-50 text-primary px-3 py-1 rounded-full">
              {hospitalTypeBn(hospital.type)}
            </span>
          ) : null}
          {hospital.open_24_hours ? (
            <span className="inline-flex items-center text-xs font-semibold bg-success/10 text-success px-3 py-1 rounded-full">
              ২৪ ঘণ্টা খোলা
            </span>
          ) : null}
          {hospital.is_verified ? (
            <span className="inline-flex items-center text-xs font-semibold bg-success/10 text-success px-3 py-1 rounded-full">
              ✓ যাচাইকৃত
            </span>
          ) : null}
        </div>

        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink leading-tight">
          {name}
        </h1>
        <p className="text-ink-subtle">{hospital.name_en}</p>

        <p className="mt-4 text-ink-muted">📍 {address}</p>
        {hospital.upazila ? (
          <p className="mt-1 text-sm text-ink-subtle">
            উপজেলা: {hospital.upazila.name_bn}
          </p>
        ) : null}

        {hospital.bed_count ? (
          <p className="mt-2 text-sm text-ink-subtle">
            শয্যাসংখ্যা: {toBanglaDigits(hospital.bed_count)}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          {hospital.phone ? (
            <a
              href={telHref(hospital.phone)}
              className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-light transition-all"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {hospital.phone}
            </a>
          ) : null}
          {hospital.emergency_phone ? (
            <a
              href={telHref(hospital.emergency_phone)}
              className="inline-flex items-center gap-2 bg-emergency text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:brightness-110 transition-all"
            >
              <Siren className="h-4 w-4" aria-hidden="true" />
              জরুরি: {hospital.emergency_phone}
            </a>
          ) : null}
          <ShareButton title={name} />
        </div>
      </section>

      {/* Services */}
      {hospital.services?.length ? (
        <section className="mt-8 bg-surface border border-border rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-2xl font-bold text-ink mb-3">
            সেবাসমূহ
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 list-disc pl-5 text-ink-muted">
            {hospital.services.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Hours */}
      {hours ? (
        <section className="mt-8 bg-surface border border-border rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-2xl font-bold text-ink mb-3">
            কার্যকালীন সময়সূচি
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
            {ORDERED_DAYS.map((d) => {
              const h = hoursFor(hours, d);
              return (
                <div key={d} className="flex justify-between text-sm">
                  <span className="text-ink-muted">{dayBn(d)}</span>
                  <span className="font-medium text-ink">
                    {h === "closed"
                      ? "বন্ধ"
                      : h === "24h"
                        ? "২৪ ঘণ্টা"
                        : (h ?? "-")}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Map placeholder */}
      <section className="mt-8 bg-surface border border-border rounded-2xl p-6">
        <h2 className="font-display text-xl font-bold text-ink mb-3">অবস্থান</h2>
        <div className="h-56 bg-primary-50 rounded-xl flex items-center justify-center text-ink-subtle text-sm">
          🗺️ ম্যাপ শীঘ্রই যোগ করা হবে
        </div>
      </section>

      {/* Report */}
      <section className="mt-8 bg-emergency-bg border-l-4 border-emergency rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="h-5 w-5 text-emergency shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-sm text-ink">
            এই তথ্যে কোন ভুল আছে? আমাদের জানালে সংশোধন করা হবে।
          </p>
        </div>
        <ReportButton
          entityType="hospital"
          entityId={hospital.id}
          entityName={name}
        />
      </section>

      <p className="mt-4 text-xs text-ink-subtle">
        সর্বশেষ আপডেট: {formatRelative(hospital.updated_at)}
      </p>

      <SchemaMarkup
        type="Hospital"
        data={{
          name,
          slug: hospital.slug,
          telephone: hospital.phone,
          address,
          addressLocality: hospital.upazila?.name_bn ?? null,
          numberOfBeds: hospital.bed_count,
          openingHours,
        }}
      />
    </div>
  );
}
