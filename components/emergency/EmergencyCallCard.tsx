import type { EmergencyContact } from "@/types/database";
import { telHref } from "@/lib/format";

type EmergencyCallCardProps = {
  contact: Pick<
    EmergencyContact,
    "id" | "name_bn" | "name_en" | "phone" | "available_24_7"
  > & { coverage_area_bn?: string | null };
};

export function EmergencyCallCard({ contact }: EmergencyCallCardProps) {
  const displayName = contact.name_bn ?? contact.name_en;

  return (
    <a
      href={telHref(contact.phone)}
      aria-label={`${displayName} - ${contact.phone} তে কল করুন`}
      className="block bg-surface border border-border rounded-xl p-5 transition-all hover:border-primary hover:shadow-md hover:scale-[1.01] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="font-semibold text-base text-ink leading-snug">
          {displayName}
        </div>
        {contact.available_24_7 ? (
          <span className="shrink-0 text-[10px] uppercase tracking-wide bg-success/10 text-success font-semibold px-2 py-0.5 rounded-full">
            24/7
          </span>
        ) : null}
      </div>
      <div className="mt-3 font-display text-4xl font-bold text-primary tracking-tight">
        {contact.phone}
      </div>
      {contact.coverage_area_bn ? (
        <p className="mt-1 text-xs text-ink-subtle">
          {contact.coverage_area_bn}
        </p>
      ) : null}
    </a>
  );
}
