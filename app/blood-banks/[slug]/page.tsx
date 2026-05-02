import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  Siren,
} from "lucide-react";
import { createPublicClient } from "@/utils/supabase/public";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ShareButton } from "@/components/layout/ShareButton";
import { ReportButton } from "@/components/report/ReportButton";
import { BloodBankCard } from "@/components/bloodbank/BloodBankCard";
import type { BloodBank, BloodBankWithRelations } from "@/types/database";
import {
  bloodBankTypeBn,
  BLOOD_GROUPS,
  dayBn,
  formatRelative,
  hoursFor,
  ORDERED_DAYS,
  telHref,
  toBanglaDigits,
} from "@/lib/format";

type BloodBankRow = BloodBank & {
  upazila: BloodBankWithRelations["upazila"];
  affiliated_hospital: BloodBankWithRelations["affiliated_hospital"];
};

const TYPE_ACCENT: Record<string, string> = {
  government: "bg-amber-50 text-amber-700 ring-amber-100",
  private: "bg-sky-50 text-sky-700 ring-sky-100",
  hospital_affiliated: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  ngo: "bg-rose-50 text-rose-700 ring-rose-100",
  voluntary_org: "bg-violet-50 text-violet-700 ring-violet-100",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("blood_banks")
    .select("name_bn, name_en, bank_type, address_bn, address_en")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return { title: "রক্ত সংগ্রহ কেন্দ্র পাওয়া যায়নি" };
  const name = data.name_bn ?? data.name_en;
  const typeBn = data.bank_type
    ? bloodBankTypeBn(data.bank_type as string)
    : "";
  const description =
    (data.address_bn as string | null) ??
    (data.address_en as string | null) ??
    `${name} — সিরাজগঞ্জের ${typeBn} রক্ত সংগ্রহ কেন্দ্র।`;
  const title = `${name} — রক্ত সংগ্রহ`;
  const url = `/blood-banks/${slug}`;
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

export default async function BloodBankProfile({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createPublicClient();

  const { data: row } = await supabase
    .from("blood_banks")
    .select(
      `*,
       upazila:upazilas!blood_banks_upazila_id_fkey(id, slug, name_bn, name_en),
       affiliated_hospital:hospitals!blood_banks_affiliated_hospital_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle<BloodBankRow>();

  if (!row) notFound();

  const name = row.name_bn ?? row.name_en;
  const accent = row.bank_type
    ? TYPE_ACCENT[row.bank_type] ?? TYPE_ACCENT.private
    : TYPE_ACCENT.private;

  const today = ORDERED_DAYS[new Date().getDay()];

  const { data: related } = await supabase
    .from("blood_banks")
    .select(
      `*, upazila:upazilas!blood_banks_upazila_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("status", "active")
    .neq("id", row.id)
    .limit(3)
    .returns<BloodBankRow[]>();

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
      <Breadcrumbs
        items={[
          { name: "রক্ত সংগ্রহ", href: "/blood-banks" },
          { name, href: `/blood-banks/${row.slug}` },
        ]}
      />

      {/* Hero */}
      <section className="mt-4 bg-emergency-bg border-l-4 border-emergency rounded-2xl p-6 md:p-8">
        <div className="flex items-start gap-3 flex-wrap">
          <div
            className={`shrink-0 w-14 h-14 rounded-full ring-1 flex items-center justify-center text-3xl ${accent}`}
            aria-hidden="true"
          >
            🩸
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              {row.bank_type ? (
                <span
                  className={`text-[10px] uppercase font-semibold tracking-wide px-2 py-0.5 rounded-full ring-1 ${accent}`}
                >
                  {bloodBankTypeBn(row.bank_type)}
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
          href={telHref(row.phone)}
          aria-label={`${name} কে কল করুন ${row.phone}`}
          className="mt-6 w-full md:w-auto inline-flex items-center justify-center gap-3 bg-emergency text-white font-bold text-3xl md:text-4xl px-8 py-4 min-h-[64px] rounded-2xl shadow-sm hover:brightness-110 transition-all"
        >
          <Phone className="h-7 w-7" aria-hidden="true" />
          {row.phone}
        </a>

        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          {row.emergency_phone ? (
            <a
              href={telHref(row.emergency_phone)}
              className="inline-flex items-center gap-1.5 text-emergency hover:underline"
            >
              <Siren className="h-4 w-4" aria-hidden="true" />
              জরুরি: {row.emergency_phone}
            </a>
          ) : null}
          {row.hotline ? (
            <a
              href={telHref(row.hotline)}
              className="inline-flex items-center gap-1.5 text-ink-muted hover:text-primary"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              হটলাইন: {row.hotline}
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
          {row.email ? (
            <a
              href={`mailto:${row.email}`}
              className="inline-flex items-center gap-1.5 text-ink-muted hover:text-primary"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              {row.email}
            </a>
          ) : null}
          {row.facebook_page ? (
            <a
              href={row.facebook_page}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-blue-600 hover:underline"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Facebook পেজ
            </a>
          ) : null}
        </div>
      </section>

      {/* Blood groups */}
      <section className="mt-6 bg-surface border border-border rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-ink mb-3">
          উপলব্ধ রক্তের গ্রুপ
        </h2>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
          {BLOOD_GROUPS.map((g) => {
            const has = (row as unknown as Record<string, boolean>)[g.column];
            return (
              <div
                key={g.key}
                className={`min-h-[64px] rounded-xl flex flex-col items-center justify-center font-display text-xl font-bold ${
                  has
                    ? "bg-emergency/10 text-emergency ring-1 ring-emergency/20"
                    : "bg-neutral-100 text-ink-subtle line-through"
                }`}
              >
                {g.label}
                <span className="text-[10px] font-normal mt-0.5">
                  {has ? "উপলব্ধ" : "নেই"}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Address + hours */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-surface border border-border rounded-2xl p-5">
          <div className="text-xs uppercase tracking-wide text-ink-subtle">
            ঠিকানা
          </div>
          <p className="mt-1 text-base text-ink">
            📍 {row.address_bn ?? row.address_en}
          </p>
          {row.upazila ? (
            <span className="mt-2 inline-flex text-[11px] bg-primary-50 text-primary px-2 py-0.5 rounded-full">
              {row.upazila.name_bn}
            </span>
          ) : null}
        </div>

        {row.operating_hours ? (
          <div className="bg-surface border border-border rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wide text-ink-subtle">
              অফিসের সময়
            </div>
            <ul className="mt-2 space-y-1 text-sm">
              {ORDERED_DAYS.map((d) => {
                const h = hoursFor(row.operating_hours, d);
                const isToday = d === today;
                return (
                  <li
                    key={d}
                    className={`flex justify-between gap-3 ${
                      isToday ? "font-semibold text-primary" : "text-ink"
                    }`}
                  >
                    <span>
                      {dayBn(d)}
                      {isToday ? " (আজ)" : ""}
                    </span>
                    <span>{h ?? "—"}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>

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

      {/* Donation */}
      {row.accepts_donors ? (
        <section className="mt-6 bg-primary-50 border border-primary/20 rounded-2xl p-5">
          <h2 className="font-display text-lg font-bold text-primary-dark mb-2">
            🩸 রক্তদাতা হিসেবে যোগ দিন
          </h2>
          {row.donation_requirements_bn ? (
            <div className="mt-2">
              <div className="text-sm font-semibold text-ink">প্রয়োজনীয় যোগ্যতা</div>
              <p className="mt-1 text-sm text-ink-muted">
                {row.donation_requirements_bn}
              </p>
            </div>
          ) : null}
          {row.donor_benefits_bn ? (
            <div className="mt-3">
              <div className="text-sm font-semibold text-ink">দাতার সুবিধা</div>
              <p className="mt-1 text-sm text-ink-muted">
                {row.donor_benefits_bn}
              </p>
            </div>
          ) : null}
          <Link
            href="/about"
            className="mt-4 inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-5 py-2.5 min-h-[44px] rounded-xl hover:bg-primary-light"
          >
            আরও জানুন
          </Link>
        </section>
      ) : null}

      {/* Testing services + price */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {(row.testing_services ?? []).length > 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wide text-ink-subtle">
              পরীক্ষা / পরিষেবা
            </div>
            <ul className="mt-2 flex flex-wrap gap-2">
              {(row.testing_services ?? []).map((t) => (
                <li
                  key={t}
                  className="text-xs bg-neutral-100 text-ink px-2 py-1 rounded-md"
                >
                  ✓ {t}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {row.price_per_bag != null ? (
          <div className="bg-surface border border-border rounded-2xl p-5">
            <div className="text-xs uppercase tracking-wide text-ink-subtle">
              মূল্য (ব্যাগ প্রতি)
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-ink">
              ৳{toBanglaDigits(row.price_per_bag)}
            </div>
            {row.price_note_bn ? (
              <p className="mt-2 text-sm text-ink-muted">{row.price_note_bn}</p>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Actions */}
      <div className="mt-6 flex items-center justify-between flex-wrap gap-3">
        <p className="text-xs text-ink-subtle">
          সর্বশেষ আপডেট: {formatRelative(row.updated_at)}
        </p>
        <div className="flex items-center gap-2">
          <ShareButton title={name} />
          <ReportButton
            entityType="blood_bank"
            entityId={row.id}
            entityName={name}
          />
        </div>
      </div>

      {/* Related */}
      {(related ?? []).length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-ink mb-4">
            আরও রক্ত সংগ্রহ কেন্দ্র
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {(related ?? []).map((b) => (
              <BloodBankCard key={b.id} bank={b} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
