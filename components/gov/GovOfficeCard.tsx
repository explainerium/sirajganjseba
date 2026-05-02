import Link from "next/link";
import { Phone } from "lucide-react";
import type { GovernmentOfficeWithRelations } from "@/types/database";
import { dayBn, telHref, todayHours } from "@/lib/format";

type GovOfficeCardProps = {
  office: GovernmentOfficeWithRelations;
};

export function GovOfficeCard({ office }: GovOfficeCardProps) {
  const displayName = office.name_bn ?? office.name_en;
  const address = office.address_bn ?? office.address_en;
  const todayLabel = todayHours(office.operating_hours);
  const today =
    ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][
      new Date().getDay()
    ] ?? "";

  return (
    <article className="bg-surface border border-border rounded-2xl p-5 transition-all hover:border-primary hover:shadow-md">
      <Link
        href={`/gov-offices/${office.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
      >
        {office.category ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium bg-primary-50 text-primary px-2 py-0.5 rounded-full">
            {office.category.icon ?? "🏛️"} {office.category.name_bn}
          </span>
        ) : null}

        <h3 className="mt-2 font-semibold text-lg text-ink leading-snug">
          {displayName}
        </h3>
        <p className="text-xs text-ink-subtle">{office.name_en}</p>

        <p className="mt-3 text-sm text-ink-muted line-clamp-2">📍 {address}</p>

        {todayLabel ? (
          <p className="mt-2 text-xs text-ink-subtle">
            আজ ({dayBn(today)}):{" "}
            <span className="text-ink-muted font-medium">
              {todayLabel === "closed" ? "বন্ধ" : todayLabel === "24h" ? "২৪ ঘণ্টা" : todayLabel}
            </span>
          </p>
        ) : null}
      </Link>

      {office.phone ? (
        <a
          href={telHref(office.phone)}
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
