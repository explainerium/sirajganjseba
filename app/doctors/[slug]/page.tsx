import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone, AlertTriangle } from "lucide-react";
import { createPublicClient } from "@/utils/supabase/public";
import { DoctorCard } from "@/components/doctor/DoctorCard";
import { ReportButton } from "@/components/report/ReportButton";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ShareButton } from "@/components/layout/ShareButton";
import { SchemaMarkup } from "@/components/seo/SchemaMarkup";
import type {
  Doctor,
  DoctorWithRelations,
  Chamber,
} from "@/types/database";
import {
  feeRange,
  formatRelative,
  initialsOf,
  telHref,
  toBanglaDigits,
} from "@/lib/format";

type DoctorRow = Doctor & {
  specialty: DoctorWithRelations["specialty"];
  upazila: DoctorWithRelations["upazila"];
  primary_hospital: DoctorWithRelations["primary_hospital"];
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("doctors")
    .select(
      "name_bn, name_en, designation, bio_bn, specialty:specialties!doctors_specialty_id_fkey(name_bn)",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return { title: "ডাক্তার পাওয়া যায়নি" };
  const name = data.name_bn ?? data.name_en;
  const spec = (data as unknown as { specialty: { name_bn: string } | null })
    .specialty?.name_bn;
  const titleTail = spec ? `${spec} বিশেষজ্ঞ` : "ডাক্তার";
  const description =
    data.bio_bn ??
    data.designation ??
    `${name} — সিরাজগঞ্জের ${titleTail}, যোগাযোগের তথ্য ও চেম্বারের ঠিকানা।`;
  const title = `${name} — ${titleTail}`;
  const url = `/doctors/${slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "profile",
      url,
      title,
      description,
      locale: "bn_BD",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default async function DoctorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createPublicClient();

  const { data: doctor } = await supabase
    .from("doctors")
    .select(
      `*,
       specialty:specialties!doctors_specialty_id_fkey(id, slug, name_bn, name_en, icon),
       upazila:upazilas!doctors_upazila_id_fkey(id, slug, name_bn, name_en),
       primary_hospital:hospitals!doctors_primary_hospital_id_fkey(id, slug, name_bn, name_en)`,
    )
    .eq("slug", slug)
    .maybeSingle<DoctorRow>();

  if (!doctor) notFound();

  const name = doctor.name_bn ?? doctor.name_en;
  const initials = initialsOf(doctor.name_en);
  const chambers: Chamber[] = Array.isArray(doctor.chambers) ? doctor.chambers : [];

  const { data: related } =
    doctor.specialty_id !== null
      ? await supabase
          .from("doctors")
          .select(
            `*,
             specialty:specialties!doctors_specialty_id_fkey(id, slug, name_bn, name_en, icon),
             upazila:upazilas!doctors_upazila_id_fkey(id, slug, name_bn, name_en),
             primary_hospital:hospitals!doctors_primary_hospital_id_fkey(id, slug, name_bn, name_en)`,
          )
          .eq("status", "active")
          .eq("specialty_id", doctor.specialty_id)
          .neq("id", doctor.id)
          .limit(4)
          .returns<DoctorRow[]>()
      : { data: [] as DoctorRow[] };

  const crumbs = [
    { name: "হোম", href: "/" },
    { name: "ডাক্তার", href: "/doctors" },
    ...(doctor.specialty
      ? [
          {
            name: doctor.specialty.name_bn,
            href: `/doctors?specialty=${encodeURIComponent(doctor.specialty.slug)}`,
          },
        ]
      : []),
    { name, href: `/doctors/${doctor.slug}` },
  ];

  const chamberAddress =
    chambers[0]?.address ?? doctor.upazila?.name_bn ?? null;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-10">
      <Breadcrumbs items={crumbs} />

      {/* Hero */}
      <section className="bg-surface border border-border rounded-2xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row gap-6 md:items-start">
          <div className="shrink-0 w-24 h-24 md:w-28 md:h-28 rounded-full bg-primary-50 text-primary font-display font-bold text-3xl md:text-4xl flex items-center justify-center">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-ink leading-tight">
              {name}
            </h1>
            <p className="text-ink-subtle">{doctor.name_en}</p>

            <div className="mt-3 flex flex-wrap gap-2">
              {doctor.specialty ? (
                <span className="inline-flex items-center gap-1 text-sm font-medium bg-primary-50 text-primary px-3 py-1 rounded-full">
                  {doctor.specialty.icon ?? "🩺"} {doctor.specialty.name_bn}
                </span>
              ) : null}
              {doctor.is_verified ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-success/10 text-success px-3 py-1 rounded-full">
                  ✓ যাচাইকৃত
                </span>
              ) : null}
            </div>

            {doctor.designation ? (
              <p className="mt-3 text-ink-muted">{doctor.designation}</p>
            ) : null}

            {doctor.qualifications?.length ? (
              <p className="mt-1 text-sm text-ink-muted">
                {doctor.qualifications.join(", ")}
              </p>
            ) : null}

            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              {doctor.years_experience ? (
                <div>
                  <div className="text-ink-subtle text-xs">অভিজ্ঞতা</div>
                  <div className="font-semibold text-ink">
                    {toBanglaDigits(doctor.years_experience)} বছর
                  </div>
                </div>
              ) : null}
              {doctor.bmdc_number ? (
                <div>
                  <div className="text-ink-subtle text-xs">BMDC</div>
                  <div className="font-semibold text-ink">{doctor.bmdc_number}</div>
                </div>
              ) : null}
              {doctor.upazila ? (
                <div>
                  <div className="text-ink-subtle text-xs">এলাকা</div>
                  <div className="font-semibold text-ink">
                    {doctor.upazila.name_bn}
                  </div>
                </div>
              ) : null}
              {feeRange(doctor.consultation_fee_min, doctor.consultation_fee_max) ? (
                <div>
                  <div className="text-ink-subtle text-xs">ভিজিট ফি</div>
                  <div className="font-semibold text-ink">
                    {feeRange(
                      doctor.consultation_fee_min,
                      doctor.consultation_fee_max,
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {doctor.phone ? (
                <a
                  href={telHref(doctor.phone)}
                  className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-light transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {doctor.phone}
                </a>
              ) : null}
              <ShareButton title={name} />
            </div>
          </div>
        </div>
      </section>

      {/* Chambers */}
      {chambers.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-display text-2xl font-bold text-ink mb-4">
            চেম্বারসমূহ
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {chambers.map((c, i) => (
              <div
                key={i}
                className="bg-surface border border-border rounded-2xl p-5"
              >
                {c.name ? (
                  <div className="font-semibold text-ink">{c.name}</div>
                ) : null}
                {c.address ? (
                  <div className="mt-1 text-sm text-ink-muted">📍 {c.address}</div>
                ) : null}
                {c.hours ? (
                  <div className="mt-1 text-sm text-ink-muted">🕒 {c.hours}</div>
                ) : null}
                {feeRange(c.fee_min ?? null, c.fee_max ?? null) ? (
                  <div className="mt-1 text-sm text-ink-muted">
                    💰 ফি: {feeRange(c.fee_min ?? null, c.fee_max ?? null)}
                  </div>
                ) : null}
                {c.phone ? (
                  <a
                    href={telHref(c.phone)}
                    className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-4 py-2.5 min-h-[48px] rounded-xl hover:bg-primary-light transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    {c.phone}
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* About */}
      {doctor.bio_bn ? (
        <section className="mt-8 bg-surface border border-border rounded-2xl p-6 md:p-8">
          <h2 className="font-display text-2xl font-bold text-ink mb-3">পরিচিতি</h2>
          <p className="text-ink-muted leading-relaxed whitespace-pre-line">
            {doctor.bio_bn}
          </p>
        </section>
      ) : null}

      {/* Primary hospital link */}
      {doctor.primary_hospital ? (
        <section className="mt-6">
          <Link
            href={`/hospitals/${doctor.primary_hospital.slug}`}
            className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
          >
            🏥 প্রাথমিক হাসপাতাল: {doctor.primary_hospital.name_bn ?? doctor.primary_hospital.name_en}
          </Link>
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
          entityType="doctor"
          entityId={doctor.id}
          entityName={name}
        />
      </section>

      {/* Last updated */}
      <p className="mt-4 text-xs text-ink-subtle">
        সর্বশেষ আপডেট: {formatRelative(doctor.updated_at)}
      </p>

      {/* Related */}
      {related && related.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-ink mb-4">
            অনুরূপ বিশেষজ্ঞ
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {related.map((d) => (
              <DoctorCard key={d.id} doctor={d} />
            ))}
          </div>
        </section>
      ) : null}

      <SchemaMarkup
        type="Physician"
        data={{
          name,
          slug: doctor.slug,
          specialty: doctor.specialty?.name_bn ?? null,
          telephone: doctor.phone,
          addressLocality:
            chamberAddress ?? doctor.upazila?.name_bn ?? null,
          image: doctor.profile_photo_url,
        }}
      />
    </div>
  );
}
