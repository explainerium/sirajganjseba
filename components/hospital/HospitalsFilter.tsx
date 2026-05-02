"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Filter as FilterIcon, X } from "lucide-react";
import { hospitalTypeBn } from "@/lib/format";

const TYPE_OPTIONS = [
  "",
  "government",
  "private",
  "ngo",
  "specialized",
  "clinic",
  "diagnostic",
];

type HospitalsFilterProps = {
  upazilas: Array<{ slug: string; name_bn: string }>;
};

export function HospitalsFilter({ upazilas }: HospitalsFilterProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [mobileOpen, setMobileOpen] = useState(false);

  const [type, setType] = useState(params.get("type") ?? "");
  const [upazila, setUpazila] = useState(params.get("upazila") ?? "");

  useEffect(() => {
    setType(params.get("type") ?? "");
    setUpazila(params.get("upazila") ?? "");
  }, [params]);

  function apply() {
    const next = new URLSearchParams();
    if (type) next.set("type", type);
    if (upazila) next.set("upazila", upazila);
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `/hospitals?${qs}` : "/hospitals");
      setMobileOpen(false);
    });
  }

  function reset() {
    setType("");
    setUpazila("");
    startTransition(() => {
      router.push("/hospitals");
      setMobileOpen(false);
    });
  }

  const form = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
      className="space-y-6"
      aria-label="হাসপাতাল ফিল্টার"
    >
      <fieldset>
        <legend className="text-sm font-semibold text-ink mb-2">ধরন</legend>
        <div className="flex flex-wrap gap-2">
          {TYPE_OPTIONS.map((t) => (
            <label key={t || "all"} className="inline-flex items-center">
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t}
                onChange={() => setType(t)}
                className="peer sr-only"
              />
              <span className="px-3 py-2 min-h-[40px] rounded-full border border-border text-sm text-ink-muted cursor-pointer peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-colors flex items-center">
                {t ? hospitalTypeBn(t) : "সব"}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-ink mb-2">উপজেলা</legend>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex items-center">
            <input
              type="radio"
              name="upazila"
              value=""
              checked={!upazila}
              onChange={() => setUpazila("")}
              className="peer sr-only"
            />
            <span className="px-3 py-2 min-h-[40px] rounded-full border border-border text-sm text-ink-muted cursor-pointer peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-colors flex items-center">
              সব
            </span>
          </label>
          {upazilas.map((u) => (
            <label key={u.slug} className="inline-flex items-center">
              <input
                type="radio"
                name="upazila"
                value={u.slug}
                checked={upazila === u.slug}
                onChange={() => setUpazila(u.slug)}
                className="peer sr-only"
              />
              <span className="px-3 py-2 min-h-[40px] rounded-full border border-border text-sm text-ink-muted cursor-pointer peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-colors flex items-center">
                {u.name_bn}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="flex-1 inline-flex items-center justify-center bg-primary text-white font-semibold px-4 py-2.5 min-h-[48px] rounded-xl hover:bg-primary-light transition-all disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          ফিল্টার করুন
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center justify-center border border-border text-ink-muted px-4 py-2.5 min-h-[48px] rounded-xl hover:bg-primary-50 hover:text-primary transition-all"
        >
          রিসেট
        </button>
      </div>
    </form>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-24 right-4 z-30 inline-flex items-center gap-2 bg-primary text-white font-semibold px-4 py-3 min-h-[48px] rounded-full shadow-lg"
        aria-label="ফিল্টার খুলুন"
      >
        <FilterIcon className="h-5 w-5" aria-hidden="true" />
        ফিল্টার
      </button>

      <div className="hidden lg:block lg:sticky lg:top-20 bg-surface border border-border rounded-2xl p-5">
        {form}
      </div>

      {mobileOpen ? (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
          role="presentation"
        >
          <div
            className="fixed bottom-0 inset-x-0 bg-surface rounded-t-3xl p-6 pb-10 max-h-[85vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-ink">ফিল্টার</h2>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 -mr-2 text-ink-muted hover:text-ink"
                aria-label="বন্ধ করুন"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {form}
          </div>
        </div>
      ) : null}
    </>
  );
}
