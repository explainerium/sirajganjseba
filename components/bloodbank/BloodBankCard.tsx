import Link from "next/link";
import { Phone } from "lucide-react";
import type { BloodBank, BloodBankWithRelations } from "@/types/database";
import {
  bloodBankTypeBn,
  BLOOD_GROUPS,
  telHref,
} from "@/lib/format";

const TYPE_BADGE: Record<string, string> = {
  government: "bg-amber-50 text-amber-700 ring-amber-100",
  private: "bg-sky-50 text-sky-700 ring-sky-100",
  hospital_affiliated: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  ngo: "bg-rose-50 text-rose-700 ring-rose-100",
  voluntary_org: "bg-violet-50 text-violet-700 ring-violet-100",
};

type Props = {
  bank: BloodBank & {
    upazila: BloodBankWithRelations["upazila"];
  };
};

export function BloodBankCard({ bank }: Props) {
  const name = bank.name_bn ?? bank.name_en;
  const badge = bank.bank_type
    ? TYPE_BADGE[bank.bank_type] ?? TYPE_BADGE.private
    : TYPE_BADGE.private;

  return (
    <article className="bg-surface border border-border rounded-2xl p-5 transition-all hover:border-primary hover:shadow-md">
      <Link
        href={`/blood-banks/${bank.slug}`}
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
      >
        <div className="flex items-start gap-3">
          <div
            className={`shrink-0 w-11 h-11 rounded-full ring-1 flex items-center justify-center text-xl ${badge}`}
            aria-hidden="true"
          >
            🩸
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              {bank.bank_type ? (
                <span
                  className={`text-[10px] uppercase font-semibold tracking-wide px-2 py-0.5 rounded-full ring-1 ${badge}`}
                >
                  {bloodBankTypeBn(bank.bank_type)}
                </span>
              ) : null}
              {bank.available_24_7 ? (
                <span className="text-[10px] uppercase tracking-wide bg-success/10 text-success font-semibold px-2 py-0.5 rounded-full">
                  ২৪/৭
                </span>
              ) : null}
              {bank.accepts_donors ? (
                <span className="text-[10px] uppercase tracking-wide bg-primary-50 text-primary font-semibold px-2 py-0.5 rounded-full">
                  রক্তদান
                </span>
              ) : null}
            </div>
            <h3 className="mt-1.5 font-semibold text-lg text-ink leading-snug">
              {name}
            </h3>
            <p className="text-xs text-ink-subtle">{bank.name_en}</p>
          </div>
        </div>

        {/* Blood group dots */}
        <div className="mt-4 grid grid-cols-8 gap-1.5">
          {BLOOD_GROUPS.map((g) => {
            const has = (bank as unknown as Record<string, boolean>)[g.column];
            return (
              <span
                key={g.key}
                title={`${g.label}: ${has ? "উপলব্ধ" : "নেই"}`}
                className={`text-[10px] font-bold flex items-center justify-center h-7 rounded-lg ${
                  has
                    ? "bg-emergency/10 text-emergency ring-1 ring-emergency/20"
                    : "bg-neutral-100 text-ink-subtle"
                }`}
              >
                {g.label}
              </span>
            );
          })}
        </div>

        {bank.upazila ? (
          <div className="mt-3 inline-flex text-[11px] bg-primary-50 text-primary px-2 py-0.5 rounded-full">
            📍 {bank.upazila.name_bn}
          </div>
        ) : null}
      </Link>

      <a
        href={telHref(bank.phone)}
        aria-label={`${name} কে কল করুন ${bank.phone}`}
        className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-4 py-2.5 min-h-[48px] rounded-xl hover:bg-primary-light transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <Phone className="h-4 w-4" aria-hidden="true" />
        {bank.phone}
      </a>
    </article>
  );
}
