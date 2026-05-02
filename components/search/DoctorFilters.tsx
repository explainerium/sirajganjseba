"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ChevronDown, Filter as FilterIcon, X } from "lucide-react";

export type FilterOption = { slug: string; name_bn: string; icon?: string | null };

type DoctorFiltersProps = {
  specialties: FilterOption[];
  upazilas: FilterOption[];
};

export function DoctorFilters({ specialties, upazilas }: DoctorFiltersProps) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [mobileOpen, setMobileOpen] = useState(false);

  const [specialty, setSpecialty] = useState(params.get("specialty") ?? "");
  const [upazila, setUpazila] = useState(params.get("upazila") ?? "");
  const [gender, setGender] = useState(params.get("gender") ?? "");

  // Keep local state in sync when the URL changes externally (e.g. chip removal)
  useEffect(() => {
    setSpecialty(params.get("specialty") ?? "");
    setUpazila(params.get("upazila") ?? "");
    setGender(params.get("gender") ?? "");
  }, [params]);

  function apply() {
    const next = new URLSearchParams();
    if (specialty) next.set("specialty", specialty);
    if (upazila) next.set("upazila", upazila);
    if (gender) next.set("gender", gender);
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `/doctors?${qs}` : "/doctors");
      setMobileOpen(false);
    });
  }

  function reset() {
    setSpecialty("");
    setUpazila("");
    setGender("");
    startTransition(() => {
      router.push("/doctors");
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
      aria-label="ডাক্তার ফিল্টার"
    >
      <div>
        <div className="text-sm font-semibold text-ink mb-2">বিশেষত্ব</div>
        <SpecialtyCombobox
          options={specialties}
          value={specialty}
          onChange={setSpecialty}
        />
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-ink mb-2">উপজেলা</legend>
        <div className="flex flex-wrap gap-2">
          <ChipRadio
            name="upazila"
            value=""
            checked={!upazila}
            onChange={setUpazila}
            label="সব"
          />
          {upazilas.map((u) => (
            <ChipRadio
              key={u.slug}
              name="upazila"
              value={u.slug}
              checked={upazila === u.slug}
              onChange={setUpazila}
              label={u.name_bn}
            />
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-semibold text-ink mb-2">লিঙ্গ</legend>
        <div className="flex flex-wrap gap-2">
          <ChipRadio name="gender" value="" checked={!gender} onChange={setGender} label="সব" />
          <ChipRadio
            name="gender"
            value="male"
            checked={gender === "male"}
            onChange={setGender}
            label="পুরুষ"
          />
          <ChipRadio
            name="gender"
            value="female"
            checked={gender === "female"}
            onChange={setGender}
            label="মহিলা"
          />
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
      {/* Mobile trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed bottom-24 right-4 z-30 inline-flex items-center gap-2 bg-primary text-white font-semibold px-4 py-3 min-h-[48px] rounded-full shadow-lg"
        aria-label="ফিল্টার খুলুন"
      >
        <FilterIcon className="h-5 w-5" aria-hidden="true" />
        ফিল্টার
      </button>

      {/* Desktop sidebar */}
      <div className="hidden lg:block lg:sticky lg:top-20 bg-surface border border-border rounded-2xl p-5">
        {form}
      </div>

      {/* Mobile drawer */}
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

function ChipRadio({
  name,
  value,
  checked,
  onChange,
  label,
}: {
  name: string;
  value: string;
  checked: boolean;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <label className="inline-flex items-center">
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="peer sr-only"
      />
      <span className="px-3 py-2 min-h-[40px] rounded-full border border-border text-sm text-ink-muted cursor-pointer peer-checked:bg-primary peer-checked:text-white peer-checked:border-primary transition-colors flex items-center">
        {label}
      </span>
    </label>
  );
}

function SpecialtyCombobox({
  options,
  value,
  onChange,
}: {
  options: FilterOption[];
  value: string;
  onChange: (v: string) => void;
}) {
  const [isOpen, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.slug === value);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.name_bn.includes(query) ||
        o.slug.toLowerCase().includes(q),
    );
  }, [query, options]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full min-h-[48px] px-3 py-2 flex items-center justify-between gap-2 rounded-xl bg-surface border border-border text-left focus:outline-none focus:ring-2 focus:ring-primary"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className={selected ? "text-ink" : "text-ink-subtle"}>
          {selected ? (
            <>
              <span aria-hidden="true" className="mr-1">
                {selected.icon ?? "🩺"}
              </span>
              {selected.name_bn}
            </>
          ) : (
            "সব বিশেষত্ব"
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 text-ink-subtle transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div className="absolute z-20 mt-1 w-full bg-surface border border-border rounded-xl shadow-lg overflow-hidden">
          <input
            autoFocus
            type="text"
            placeholder="বিশেষত্ব খুঁজুন..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full px-3 py-2.5 border-b border-border text-sm focus:outline-none"
          />
          <ul role="listbox" className="max-h-64 overflow-y-auto py-1">
            <li>
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                  setQuery("");
                }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-primary-50 ${
                  !value ? "bg-primary-50 text-primary font-medium" : "text-ink-muted"
                }`}
              >
                সব বিশেষত্ব
              </button>
            </li>
            {filtered.length === 0 ? (
              <li className="px-3 py-3 text-sm text-ink-subtle">
                কোন মিল পাওয়া যায়নি
              </li>
            ) : (
              filtered.map((o) => (
                <li key={o.slug}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(o.slug);
                      setOpen(false);
                      setQuery("");
                    }}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-primary-50 flex items-center gap-2 ${
                      value === o.slug
                        ? "bg-primary-50 text-primary font-medium"
                        : "text-ink"
                    }`}
                  >
                    <span aria-hidden="true">{o.icon ?? "🩺"}</span>
                    {o.name_bn}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
