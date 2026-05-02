import Link from "next/link";
import { Phone } from "lucide-react";
import type { HospitalWithRelations } from "@/types/database";
import { hospitalTypeBn, telHref, toBanglaDigits } from "@/lib/format";

type HospitalCardProps = {
  hospital: HospitalWithRelations;
};

export function HospitalCard({ hospital }: HospitalCardProps) {
  const displayName = hospital.name_bn ?? hospital.name_en;
  const address = hospital.address_bn ?? hospital.address_en;

  return (
    <article className="bg-surface border border-border rounded-2xl p-5 transition-all hover:border-primary hover:shadow-md">
      <Link
        href={`/hospitals/${hospital.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
      >
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          {hospital.type ? (
            <span className="text-xs font-medium bg-primary-50 text-primary px-2 py-0.5 rounded-full">
              {hospitalTypeBn(hospital.type)}
            </span>
          ) : null}
          {hospital.open_24_hours ? (
            <span className="text-[10px] uppercase tracking-wide bg-success/10 text-success font-semibold px-2 py-0.5 rounded-full">
              24/7
            </span>
          ) : null}
        </div>

        <h3 className="font-semibold text-lg text-ink leading-snug">
          {displayName}
        </h3>
        <p className="text-xs text-ink-subtle">{hospital.name_en}</p>

        <p className="mt-3 text-sm text-ink-muted line-clamp-2">📍 {address}</p>

        {hospital.bed_count ? (
          <p className="mt-2 text-xs text-ink-subtle">
            শয্যা: {toBanglaDigits(hospital.bed_count)}
          </p>
        ) : null}
      </Link>

      {hospital.phone ? (
        <a
          href={telHref(hospital.phone)}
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
