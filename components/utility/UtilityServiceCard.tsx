import Link from "next/link";
import { Phone } from "lucide-react";
import type { UtilityServiceWithRelations } from "@/types/database";
import {
  telHref,
  utilityProviderBn,
  utilityServiceBn,
  utilityServiceIcon,
} from "@/lib/format";

const TYPE_BADGE: Record<string, string> = {
  electricity: "bg-amber-50 text-amber-700 ring-amber-100",
  water: "bg-sky-50 text-sky-700 ring-sky-100",
  gas: "bg-orange-50 text-orange-700 ring-orange-100",
  internet: "bg-violet-50 text-violet-700 ring-violet-100",
};

type Props = {
  service: UtilityServiceWithRelations;
};

export function UtilityServiceCard({ service }: Props) {
  const name = service.name_bn ?? service.name_en;
  const area =
    service.service_area_bn ??
    service.service_area_en ??
    service.address_bn ??
    service.address_en;
  const primaryPhone =
    service.hotline ?? service.phone ?? service.complaint_number ?? null;

  return (
    <article className="bg-surface border border-border rounded-2xl p-5 transition-all hover:border-primary hover:shadow-md">
      <Link
        href={`/utilities/${service.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
      >
        <div className="flex items-start gap-3">
          <div
            className={`shrink-0 w-11 h-11 rounded-full ring-1 flex items-center justify-center text-xl ${
              TYPE_BADGE[service.service_type] ?? TYPE_BADGE.electricity
            }`}
            aria-hidden="true"
          >
            {utilityServiceIcon(service.service_type)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10px] uppercase font-semibold tracking-wide px-2 py-0.5 rounded-full ring-1 ${
                  TYPE_BADGE[service.service_type] ?? TYPE_BADGE.electricity
                }`}
              >
                {utilityServiceBn(service.service_type)}
              </span>
              {service.provider_type ? (
                <span className="text-xs text-ink-muted">
                  {utilityProviderBn(service.provider_type)}
                </span>
              ) : null}
              {service.available_24_7 ? (
                <span className="text-[10px] uppercase tracking-wide bg-success/10 text-success font-semibold px-2 py-0.5 rounded-full">
                  24/7
                </span>
              ) : null}
            </div>
            <h3 className="mt-1.5 font-semibold text-lg text-ink leading-snug">
              {name}
            </h3>
            <p className="text-xs text-ink-subtle">{service.name_en}</p>
          </div>
        </div>

        {area ? (
          <p className="mt-3 text-sm text-ink-muted line-clamp-2">📍 {area}</p>
        ) : null}

        {service.upazila ? (
          <div className="mt-2 inline-flex text-[11px] bg-primary-50 text-primary px-2 py-0.5 rounded-full">
            {service.upazila.name_bn}
          </div>
        ) : null}
      </Link>

      {primaryPhone ? (
        <a
          href={telHref(primaryPhone)}
          aria-label={`${name} কে কল করুন`}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-4 py-2.5 min-h-[48px] rounded-xl hover:bg-primary-light transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          {primaryPhone}
        </a>
      ) : null}
    </article>
  );
}
