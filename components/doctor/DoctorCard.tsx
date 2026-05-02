import Link from "next/link";
import { Phone } from "lucide-react";
import type { DoctorWithRelations } from "@/types/database";
import { feeRange, initialsOf, telHref, toBanglaDigits } from "@/lib/format";

type DoctorCardProps = {
  doctor: DoctorWithRelations;
};

export function DoctorCard({ doctor }: DoctorCardProps) {
  const displayName = doctor.name_bn ?? doctor.name_en;
  const initials = initialsOf(doctor.name_en);
  const firstChamber = doctor.chambers?.[0];
  const primaryPhone = doctor.phone ?? firstChamber?.phone ?? null;
  const fee = feeRange(doctor.consultation_fee_min, doctor.consultation_fee_max);

  return (
    <article className="bg-surface border border-border rounded-2xl p-5 transition-all hover:border-primary hover:shadow-md">
      <Link
        href={`/doctors/${doctor.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
      >
        <div className="flex items-start gap-4">
          <div className="shrink-0 w-14 h-14 rounded-full bg-primary-50 text-primary font-display font-bold text-lg flex items-center justify-center">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-lg text-ink leading-snug">
              {displayName}
            </h3>
            <p className="text-xs text-ink-subtle">{doctor.name_en}</p>
            {doctor.specialty ? (
              <span className="inline-flex items-center gap-1 mt-2 text-xs font-medium bg-primary-50 text-primary px-2 py-0.5 rounded-full">
                {doctor.specialty.icon ?? "🩺"} {doctor.specialty.name_bn}
              </span>
            ) : null}
          </div>
        </div>

        {doctor.qualifications?.length ? (
          <p className="mt-3 text-sm text-ink-muted">
            {doctor.qualifications.join(", ")}
          </p>
        ) : null}
        {doctor.designation ? (
          <p className="text-sm text-ink-subtle">{doctor.designation}</p>
        ) : null}

        {firstChamber?.address ? (
          <p className="mt-3 text-sm text-ink-muted line-clamp-2">
            📍 {firstChamber.address}
          </p>
        ) : null}

        <div className="mt-3 flex items-center justify-between gap-2">
          {fee ? (
            <span className="text-sm text-ink-muted">ফি: {fee}</span>
          ) : (
            <span />
          )}
          {doctor.years_experience ? (
            <span className="text-xs text-ink-subtle">
              অভিজ্ঞতা: {toBanglaDigits(doctor.years_experience)} বছর
            </span>
          ) : null}
        </div>
      </Link>

      {primaryPhone ? (
        <a
          href={telHref(primaryPhone)}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-4 py-2.5 min-h-[48px] rounded-xl hover:bg-primary-light transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          aria-label={`${displayName} কে কল করুন`}
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          কল করুন
        </a>
      ) : null}
    </article>
  );
}
