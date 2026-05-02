import Link from "next/link";
import { Phone, Snowflake, Wind, Activity, Heart } from "lucide-react";
import type {
  AmbulanceService,
  AmbulanceServiceWithRelations,
} from "@/types/database";
import {
  ambulanceCategoryBn,
  ambulanceServiceBn,
  ambulanceServiceIcon,
  priceRangeBn,
  telHref,
  toBanglaDigits,
} from "@/lib/format";

const TYPE_BADGE: Record<string, string> = {
  government: "bg-amber-50 text-amber-700 ring-amber-100",
  private: "bg-sky-50 text-sky-700 ring-sky-100",
  hospital_affiliated: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  ngo: "bg-rose-50 text-rose-700 ring-rose-100",
};

type Props = {
  service: AmbulanceService & {
    upazila: AmbulanceServiceWithRelations["upazila"];
  };
};

export function AmbulanceCard({ service }: Props) {
  const name = service.name_bn ?? service.name_en;
  const badge = TYPE_BADGE[service.service_type] ?? TYPE_BADGE.private;
  const price = priceRangeBn(service.price_range_min, service.price_range_max);

  return (
    <article className="bg-surface border border-border rounded-2xl p-5 transition-all hover:border-primary hover:shadow-md">
      <Link
        href={`/ambulance/${service.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
      >
        <div className="flex items-start gap-3">
          <div
            className={`shrink-0 w-11 h-11 rounded-full ring-1 flex items-center justify-center text-xl ${badge}`}
            aria-hidden="true"
          >
            🚑
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10px] uppercase font-semibold tracking-wide px-2 py-0.5 rounded-full ring-1 ${badge}`}
              >
                <span aria-hidden="true">
                  {ambulanceServiceIcon(service.service_type)}
                </span>{" "}
                {ambulanceServiceBn(service.service_type)}
              </span>
              {service.ambulance_category ? (
                <span className="text-[10px] uppercase tracking-wide bg-primary-50 text-primary font-semibold px-2 py-0.5 rounded-full">
                  {ambulanceCategoryBn(service.ambulance_category)}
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

        {service.coverage_area_bn ? (
          <p className="mt-3 text-sm text-ink-muted line-clamp-2">
            📍 {service.coverage_area_bn}
          </p>
        ) : null}

        <div className="mt-3 flex items-center gap-2 flex-wrap">
          {service.upazila ? (
            <span className="text-[11px] bg-primary-50 text-primary px-2 py-0.5 rounded-full">
              {service.upazila.name_bn}
            </span>
          ) : null}
          {price ? (
            <span className="text-[11px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
              💰 {price}
            </span>
          ) : null}
          {service.response_time_minutes ? (
            <span className="text-[11px] bg-neutral-100 text-ink-muted px-2 py-0.5 rounded-full">
              ⏱ {toBanglaDigits(service.response_time_minutes)} মিনিট
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex items-center gap-3 text-ink-subtle text-sm">
          {service.has_oxygen ? (
            <span title="অক্সিজেন" className="inline-flex items-center gap-1">
              <Wind className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-[11px]">O₂</span>
            </span>
          ) : null}
          {service.has_ventilator ? (
            <span title="ভেন্টিলেটর" className="inline-flex items-center gap-1">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-[11px]">Vent</span>
            </span>
          ) : null}
          {service.has_defibrillator ? (
            <span title="ডিফিব্রিলেটর" className="inline-flex items-center gap-1">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-[11px]">Defib</span>
            </span>
          ) : null}
          {service.has_ac ? (
            <span title="এসি" className="inline-flex items-center gap-1">
              <span className="text-[11px]">❄ AC</span>
            </span>
          ) : null}
          {service.has_freezing ? (
            <span title="ফ্রিজিং" className="inline-flex items-center gap-1">
              <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-[11px]">Freeze</span>
            </span>
          ) : null}
        </div>
      </Link>

      <a
        href={telHref(service.primary_phone)}
        aria-label={`${name} কে কল করুন ${service.primary_phone}`}
        className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-4 py-2.5 min-h-[48px] rounded-xl hover:bg-primary-light transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <Phone className="h-4 w-4" aria-hidden="true" />
        {service.primary_phone}
      </a>
    </article>
  );
}
