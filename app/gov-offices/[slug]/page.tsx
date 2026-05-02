import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, AlertTriangle, Mail, Globe } from "lucide-react";
import { createPublicClient } from "@/utils/supabase/public";
import { ReportButton } from "@/components/report/ReportButton";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ShareButton } from "@/components/layout/ShareButton";
import { SchemaMarkup } from "@/components/seo/SchemaMarkup";
import type {
  GovernmentOffice,
  GovernmentOfficeWithRelations,
} from "@/types/database";
import {
  dayBn,
  formatRelative,
  hoursFor,
  ORDERED_DAYS,
  telHref,
} from "@/lib/format";

type OfficeRow = GovernmentOffice & {
  category: GovernmentOfficeWithRelations["category"];
  upazila: GovernmentOfficeWithRelations["upazila"];
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("government_offices")
    .select(
      "name_bn, name_en, address_bn, address_en, category:office_categories!government_offices_category_id_fkey(name_bn)",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return { title: "অফিস পাওয়া যায়নি" };
  const name = data.name_bn ?? data.name_en;
  const catName = (data as unknown as { category: { name_bn: string } | null })
    .category?.name_bn;
  const description =
    data.address_bn ??
    data.address_en ??
    `${name} — সিরাজগঞ্জের ${catName ?? "সরকারি অফিস"}, যোগাযোগ ও সেবার তথ্য।`;
  const title = catName ? `${name} — ${catName}` : name;
  const url = `/gov-offices/${slug}`;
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

export default async function GovOfficeProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createPublicClient();

  const { data: office } = await supabase
    .from("government_offices")
    .select(
      `*,
       category:office_categories!government_offices_category_id_fkey(id, slug, name_bn, name_en, icon),
       upazila:upazilas!government_offices_upazila_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("slug", slug)
    .maybeSingle<OfficeRow>();

  if (!office) notFound();

  const name = office.name_bn ?? office.name_en;
  const address = office.address_bn ?? office.address_en;
  const hours = office.operating_hours ?? null;

  const crumbs = [
    { name: "হোম", href: "/" },
    { name: "সরকারি অফিস", href: "/gov-offices" },
    ...(office.category
      ? [
          {
            name: office.category.name_bn,
            href: `/gov-offices?category=${encodeURIComponent(office.category.slug)}`,
          },
        ]
      : []),
    { name, href: `/gov-offices/${office.slug}` },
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
        {office.category ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium bg-primary-50 text-primary px-3 py-1 rounded-full">
            {office.category.icon ?? "🏛️"} {office.category.name_bn}
          </span>
        ) : null}

        <h1 className="mt-3 font-display text-3xl md:text-4xl font-bold text-ink leading-tight">
          {name}
        </h1>
        <p className="text-ink-subtle">{office.name_en}</p>

        <p className="mt-4 text-ink-muted">📍 {address}</p>
        {office.upazila ? (
          <p className="mt-1 text-sm text-ink-subtle">
            উপজেলা: {office.upazila.name_bn}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          {office.phone ? (
            <a
              href={telHref(office.phone)}
              className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-light transition-all"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {office.phone}
            </a>
          ) : null}
          {office.hotline ? (
            <a
              href={telHref(office.hotline)}
              className="inline-flex items-center gap-2 border border-primary text-primary font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-50 transition-all"
            >
              হটলাইন: {office.hotline}
            </a>
          ) : null}
          {office.email ? (
            <a
              href={`mailto:${office.email}`}
              className="inline-flex items-center gap-2 border border-border text-ink-muted font-medium px-4 py-3 min-h-[48px] rounded-xl hover:text-primary hover:border-primary transition-all"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {office.email}
            </a>
          ) : null}
          {office.website ? (
            <a
              href={office.website}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-border text-ink-muted font-medium px-4 py-3 min-h-[48px] rounded-xl hover:text-primary hover:border-primary transition-all"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              ওয়েবসাইট
            </a>
          ) : null}
          <ShareButton title={name} />
        </div>
      </section>

      {/* Services */}
      {office.services_offered_bn?.length ? (
        <section className="mt-8 bg-surface border border-border rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-2xl font-bold text-ink mb-3">
            প্রদত্ত সেবাসমূহ
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 list-disc pl-5 text-ink-muted">
            {office.services_offered_bn.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Documents required */}
      {office.documents_required_bn ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-xl font-bold text-ink mb-2">
            প্রয়োজনীয় কাগজপত্র
          </h2>
          <p className="text-ink-muted whitespace-pre-line">
            {office.documents_required_bn}
          </p>
        </section>
      ) : null}

      {/* Fees */}
      {office.fees_info ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-xl font-bold text-ink mb-2">ফি</h2>
          <p className="text-ink-muted whitespace-pre-line">{office.fees_info}</p>
        </section>
      ) : null}

      {/* Officer */}
      {office.officer_in_charge || office.officer_designation ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-xl font-bold text-ink mb-2">
            দায়িত্বপ্রাপ্ত কর্মকর্তা
          </h2>
          {office.officer_in_charge ? (
            <p className="font-medium text-ink">{office.officer_in_charge}</p>
          ) : null}
          {office.officer_designation ? (
            <p className="text-sm text-ink-muted">{office.officer_designation}</p>
          ) : null}
          {office.officer_contact ? (
            <a
              href={telHref(office.officer_contact)}
              className="mt-3 inline-flex items-center gap-2 border border-primary text-primary font-medium px-4 py-2 min-h-[44px] rounded-xl hover:bg-primary-50 transition-all"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {office.officer_contact}
            </a>
          ) : null}
        </section>
      ) : null}

      {/* Hours */}
      {hours ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-xl font-bold text-ink mb-3">
            কার্যকালীন সময়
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
      <section className="mt-6 bg-surface border border-border rounded-2xl p-6">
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
          entityType="gov_office"
          entityId={office.id}
          entityName={name}
        />
      </section>

      <p className="mt-4 text-xs text-ink-subtle">
        সর্বশেষ আপডেট: {formatRelative(office.updated_at)}
      </p>

      <SchemaMarkup
        type="GovernmentOffice"
        data={{
          name,
          slug: office.slug,
          telephone: office.phone,
          address,
          addressLocality: office.upazila?.name_bn ?? null,
          openingHours,
          areaServed: office.upazila?.name_bn ?? null,
        }}
      />
    </div>
  );
}
