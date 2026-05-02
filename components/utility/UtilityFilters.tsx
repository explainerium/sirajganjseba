"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Filter as FilterIcon, X } from "lucide-react";
import {
  utilityProviderBn,
  UTILITY_PROVIDER_TYPES,
} from "@/lib/format";

type Props = {
  upazilas: Array<{ slug: string; name_bn: string }>;
};

export function UtilityFilters({ upazilas }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [provider, setProvider] = useState(params.get("provider") ?? "");
  const [upazila, setUpazila] = useState(params.get("upazila") ?? "");
  const [only24, setOnly24] = useState(params.get("open24") === "1");

  useEffect(() => {
    setProvider(params.get("provider") ?? "");
    setUpazila(params.get("upazila") ?? "");
    setOnly24(params.get("open24") === "1");
  }, [params]);

  function apply() {
    const next = new URLSearchParams();
    const keepType = params.get("type");
    if (keepType) next.set("type", keepType);
    if (provider) next.set("provider", provider);
    if (upazila) next.set("upazila", upazila);
    if (only24) next.set("open24", "1");
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `/utilities?${qs}` : "/utilities");
      setMobileOpen(false);
    });
  }

  function reset() {
    setProvider("");
    setUpazila("");
    setOnly24(false);
    const keepType = params.get("type");
    startTransition(() => {
      router.push(keepType ? `/utilities?type=${keepType}` : "/utilities");
      setMobileOpen(false);
    });
  }

  const form = (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
      className="space-y-5"
      aria-label="ইউটিলিটি ফিল্টার"
    >
      <fieldset>
        <legend className="text-sm font-semibold text-ink mb-2">প্রোভাইডার</legend>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex items-center">
            <input
              type="radio"
              name="provider"
              value=""
              checked={!provider}
              onChange={() => setProvider("")}
              className="peer sr-only"
            />
            <span className="px-3 py-2 min-h-[40px] rounded-full border border-border text-sm text-ink-muted cursor-pointer peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-colors flex items-center">
              সব
            </span>
          </label>
          {UTILITY_PROVIDER_TYPES.map((p) => (
            <label key={p} className="inline-flex items-center">
              <input
                type="radio"
                name="provider"
                value={p}
                checked={provider === p}
                onChange={() => setProvider(p)}
                className="peer sr-only"
              />
              <span className="px-3 py-2 min-h-[40px] rounded-full border border-border text-sm text-ink-muted cursor-pointer peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-colors flex items-center">
                {utilityProviderBn(p)}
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

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          checked={only24}
          onChange={(e) => setOnly24(e.target.checked)}
          className="w-4 h-4 accent-primary"
        />
        <span className="text-sm text-ink">শুধু ২৪/৭ খোলা</span>
      </label>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="flex-1 inline-flex items-center justify-center bg-primary text-white font-semibold px-4 py-2.5 min-h-[48px] rounded-xl hover:bg-primary-light transition-all disabled:opacity-60"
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
