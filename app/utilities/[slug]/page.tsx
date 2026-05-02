import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  Globe,
  Mail,
  MessageCircle,
  Phone,
  Siren,
} from "lucide-react";
import { createPublicClient } from "@/utils/supabase/public";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ShareButton } from "@/components/layout/ShareButton";
import { ReportButton } from "@/components/report/ReportButton";
import { UtilityServiceCard } from "@/components/utility/UtilityServiceCard";
import type {
  UtilityService,
  UtilityServiceWithRelations,
} from "@/types/database";
import {
  dayBn,
  formatRelative,
  hoursFor,
  ORDERED_DAYS,
  telHref,
  utilityProviderBn,
  utilityServiceBn,
  utilityServiceIcon,
} from "@/lib/format";

type UtilityRow = UtilityService & {
  upazila: UtilityServiceWithRelations["upazila"];
};

const TYPE_ACCENT: Record<string, string> = {
  electricity: "bg-amber-50 text-amber-700 ring-amber-100",
  water: "bg-sky-50 text-sky-700 ring-sky-100",
  gas: "bg-orange-50 text-orange-700 ring-orange-100",
  internet: "bg-violet-50 text-violet-700 ring-violet-100",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("utility_services")
    .select("name_bn, name_en, service_type, address_bn, address_en, service_area_bn")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return { title: "ইউটিলিটি সেবা পাওয়া যায়নি" };
  const name = data.name_bn ?? data.name_en;
  const typeBn = utilityServiceBn(data.service_type as string);
  const description =
    data.service_area_bn ??
    data.address_bn ??
    data.address_en ??
    `${name} — সিরাজগঞ্জের ${typeBn} সেবা, যোগাযোগ ও অভিযোগের পদ্ধতি।`;
  const title = `${name} — ${typeBn}`;
  const url = `/utilities/${slug}`;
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

export default async function UtilityProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createPublicClient();

  const { data: service } = await supabase
    .from("utility_services")
    .select(
      `*, upazila:upazilas!utility_services_upazila_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("slug", slug)
    .maybeSingle<UtilityRow>();

  if (!service) notFound();

  const name = service.name_bn ?? service.name_en;
  const address = service.address_bn ?? service.address_en;
  const hours = service.operating_hours ?? null;
  const typeBn = utilityServiceBn(service.service_type);
  const todayKey = ORDERED_DAYS[new Date().getDay()];

  const { data: related } = await supabase
    .from("utility_services")
    .select(
      `*, upazila:upazilas!utility_services_upazila_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("status", "active")
    .eq("service_type", service.service_type)
    .neq("id", service.id)
    .limit(3)
    .returns<UtilityRow[]>();

  const primaryPhone = service.hotline ?? service.phone ?? null;
  const complaint = service.complaint_number ?? null;

  const crumbs = [
    { name: "হোম", href: "/" },
    { name: "ইউটিলিটি", href: "/utilities" },
    {
      name: typeBn,
      href: `/utilities?type=${service.service_type}`,
    },
    { name, href: `/utilities/${service.slug}` },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-10">
      <Breadcrumbs items={crumbs} />

      {/* Hero */}
      <section className="bg-surface border border-border rounded-2xl p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span
            className={`inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide px-3 py-1 rounded-full ring-1 ${
              TYPE_ACCENT[service.service_type] ?? TYPE_ACCENT.electricity
            }`}
          >
            <span aria-hidden="true">
              {utilityServiceIcon(service.service_type)}
            </span>
            {typeBn}
          </span>
          {service.provider_type ? (
            <span className="inline-flex items-center text-xs text-ink-muted bg-neutral-100 px-3 py-1 rounded-full">
              {utilityProviderBn(service.provider_type)}
            </span>
          ) : null}
          {service.available_24_7 ? (
            <span className="inline-flex items-center text-xs font-semibold bg-success/10 text-success px-3 py-1 rounded-full">
              ২৪ ঘণ্টা খোলা
            </span>
          ) : null}
          {service.is_verified ? (
            <span className="inline-flex items-center text-xs font-semibold bg-success/10 text-success px-3 py-1 rounded-full">
              ✓ যাচাইকৃত
            </span>
          ) : null}
        </div>

        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink leading-tight">
          {name}
        </h1>
        <p className="text-ink-subtle">{service.name_en}</p>

        <p className="mt-4 text-ink-muted">📍 {address}</p>
        {service.upazila ? (
          <p className="mt-1 text-sm text-ink-subtle">
            উপজেলা: {service.upazila.name_bn}
          </p>
        ) : null}
      </section>

      {/* Primary contact */}
      <section className="mt-6 bg-primary-50/60 border border-primary/10 rounded-2xl p-6 md:p-8">
        <h2 className="font-display text-xl font-bold text-ink mb-4">
          সরাসরি যোগাযোগ
        </h2>
        <div className="flex flex-wrap gap-3 items-center">
          {primaryPhone ? (
            <a
              href={telHref(primaryPhone)}
              className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-6 py-4 min-h-[56px] rounded-xl hover:bg-primary-light transition-all text-lg md:text-xl"
            >
              <Phone className="h-5 w-5" aria-hidden="true" />
              {primaryPhone}
            </a>
          ) : null}
          {complaint && complaint !== primaryPhone ? (
            <a
              href={telHref(complaint)}
              className="inline-flex items-center gap-2 bg-emergency text-white font-semibold px-5 py-3 min-h-[52px] rounded-xl hover:brightness-110 transition-all"
            >
              <Siren className="h-4 w-4" aria-hidden="true" />
              অভিযোগ: {complaint}
            </a>
          ) : null}
          {service.whatsapp ? (
            <a
              href={`https://wa.me/${service.whatsapp.replace(/[^+\d]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-emerald-200 text-emerald-700 font-medium px-4 py-3 min-h-[48px] rounded-xl hover:bg-emerald-50 transition-all"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              WhatsApp
            </a>
          ) : null}
          {service.email ? (
            <a
              href={`mailto:${service.email}`}
              className="inline-flex items-center gap-2 border border-border text-ink-muted font-medium px-4 py-3 min-h-[48px] rounded-xl hover:text-primary hover:border-primary transition-all"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {service.email}
            </a>
          ) : null}
          {service.website ? (
            <a
              href={service.website}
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

      {/* Electricity-specific emergency banner */}
      {service.service_type === "electricity" && complaint ? (
        <section className="mt-6 bg-emergency-bg border-l-4 border-emergency rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <p className="text-ink font-medium">
            <strong>লোডশেডিং বা বিদ্যুৎ সমস্যা?</strong> {complaint} এ কল করুন।
          </p>
          <a
            href={telHref(complaint)}
            className="inline-flex items-center gap-2 bg-emergency text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:brightness-110"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            এখনই কল করুন
          </a>
        </section>
      ) : null}

      {/* Service area */}
      {service.service_area_bn ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold text-ink mb-2">
            সেবা এলাকা
          </h2>
          <p className="text-ink-muted">{service.service_area_bn}</p>
        </section>
      ) : null}

      {/* Operating hours */}
      {hours ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold text-ink mb-3">
            কার্যকালীন সময়সূচি
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
            {ORDERED_DAYS.map((d) => {
              const h = hoursFor(hours, d);
              const isToday = d === todayKey;
              return (
                <div
                  key={d}
                  className={`flex justify-between text-sm px-2 py-1 rounded ${
                    isToday ? "bg-primary-50 font-semibold" : ""
                  }`}
                >
                  <span className={isToday ? "text-primary" : "text-ink-muted"}>
                    {dayBn(d)}
                    {isToday ? " (আজ)" : ""}
                  </span>
                  <span className={isToday ? "text-primary" : "text-ink"}>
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

      {/* Complaint procedure */}
      {service.complaint_procedure_bn ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-xl font-bold text-ink mb-3">
            অভিযোগ করার পদ্ধতি
          </h2>
          <p className="text-ink leading-relaxed whitespace-pre-line">
            {service.complaint_procedure_bn}
          </p>
        </section>
      ) : null}

      {/* Required documents */}
      {service.required_documents_bn?.length ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold text-ink mb-3">
            নতুন সংযোগের জন্য প্রয়োজনীয় কাগজপত্র
          </h2>
          <ul className="list-disc pl-5 space-y-1 text-ink-muted">
            {service.required_documents_bn.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Bill payment methods */}
      {service.bill_payment_methods?.length ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold text-ink mb-3">
            বিল পরিশোধের উপায়
          </h2>
          <div className="flex flex-wrap gap-2">
            {service.bill_payment_methods.map((m) => (
              <span
                key={m}
                className="text-sm bg-primary-50 text-primary px-3 py-1 rounded-full"
              >
                {m}
              </span>
            ))}
          </div>
        </section>
      ) : null}

      {/* Officer */}
      {service.officer_in_charge || service.officer_designation ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold text-ink mb-2">
            দায়িত্বপ্রাপ্ত কর্মকর্তা
          </h2>
          {service.officer_in_charge ? (
            <p className="font-medium text-ink">{service.officer_in_charge}</p>
          ) : null}
          {service.officer_designation ? (
            <p className="text-sm text-ink-muted">
              {service.officer_designation}
            </p>
          ) : null}
          {service.officer_contact ? (
            <a
              href={telHref(service.officer_contact)}
              className="mt-3 inline-flex items-center gap-2 border border-primary text-primary font-medium px-4 py-2 min-h-[44px] rounded-xl hover:bg-primary-50 transition-all"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              {service.officer_contact}
            </a>
          ) : null}
        </section>
      ) : null}

      {/* Map placeholder */}
      {service.latitude && service.longitude ? (
        <section className="mt-6 bg-surface border border-border rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold text-ink mb-3">অবস্থান</h2>
          <div className="h-56 bg-primary-50 rounded-xl flex items-center justify-center text-ink-subtle text-sm">
            🗺️ ম্যাপ শীঘ্রই যোগ করা হবে
          </div>
        </section>
      ) : null}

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
          entityType="utility"
          entityId={service.id}
          entityName={name}
        />
      </section>

      <p className="mt-4 text-xs text-ink-subtle">
        সর্বশেষ আপডেট: {formatRelative(service.updated_at)}
      </p>

      {related && related.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-ink mb-4">
            অনুরূপ সেবা
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {related.map((r) => (
              <UtilityServiceCard key={r.id} service={r} />
            ))}
          </div>
          <div className="mt-4">
            <Link
              href={`/utilities?type=${service.service_type}`}
              className="text-sm text-primary hover:underline"
            >
              সব {typeBn} সেবা দেখুন →
            </Link>
          </div>
        </section>
      ) : null}
    </div>
  );
}
