"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { SearchType } from "@/app/api/autocomplete/route";

export type TypeOption = {
  value: SearchType;
  icon: string; // empty string = no icon (used for "all")
  label: string;
  placeholder: string;
};

export const SEARCH_TYPES: TypeOption[] = [
  {
    value: "all",
    icon: "",
    label: "সব",
    placeholder: "ডাক্তার, হাসপাতাল, সেবা খুঁজুন...",
  },
  {
    value: "doctor",
    icon: "🩺",
    label: "ডাক্তার",
    placeholder: "ডাক্তারের নাম লিখুন...",
  },
  {
    value: "specialty",
    icon: "⚕️",
    label: "বিশেষজ্ঞ",
    placeholder: "যেমন: হৃদরোগ, চর্মরোগ...",
  },
  {
    value: "hospital",
    icon: "🏥",
    label: "হাসপাতাল",
    placeholder: "হাসপাতালের নাম...",
  },
  {
    value: "gov",
    icon: "🏛️",
    label: "সরকারি অফিস",
    placeholder: "অফিসের নাম বা ধরন...",
  },
  {
    value: "utility",
    icon: "⚡",
    label: "ইউটিলিটি",
    placeholder: "বিদ্যুৎ অফিস, ইন্টারনেট প্রোভাইডার...",
  },
  {
    value: "ambulance",
    icon: "🚑",
    label: "অ্যাম্বুলেন্স",
    placeholder: "অ্যাম্বুলেন্স সেবার নাম...",
  },
  {
    value: "blood_bank",
    icon: "🩸",
    label: "রক্ত সংগ্রহ",
    placeholder: "ব্লাড ব্যাংক, রক্তদাতা সংগঠন...",
  },
  {
    value: "emergency",
    icon: "🚨",
    label: "জরুরি নম্বর",
    placeholder: "সেবার নাম...",
  },
];

type Props = {
  type: SearchType;
  onChange: (t: SearchType) => void;
  className?: string;
};

export function TypeSelector({ type, onChange, className = "" }: Props) {
  const [isOpen, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = SEARCH_TYPES.find((t) => t.value === type) ?? SEARCH_TYPES[0];

  useEffect(() => {
    if (!isOpen) return;
    const mouseHandler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", mouseHandler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", mouseHandler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [isOpen]);

  return (
    <div ref={ref} className={`relative h-full text-left ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`ধরন: ${current.label}`}
        className={`h-full inline-flex items-center gap-2 px-4 min-w-[100px] border-r border-border rounded-l-2xl md:rounded-l-full text-sm md:text-base font-semibold text-ink text-left whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset ${
          isOpen ? "bg-neutral-100" : "hover:bg-neutral-50"
        }`}
      >
        {current.icon ? (
          <span className="text-base shrink-0" aria-hidden="true">
            {current.icon}
          </span>
        ) : null}
        <span className="text-left whitespace-nowrap">{current.label}</span>
        <ChevronDown
          className={`h-4 w-4 text-ink-subtle shrink-0 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <div
          role="listbox"
          className="absolute z-40 top-[calc(100%+8px)] left-0 min-w-[220px] bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden anim-scale-in text-left"
        >
          {SEARCH_TYPES.map((t) => {
            const active = t.value === type;
            return (
              <button
                key={t.value}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(t.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                  active
                    ? "bg-primary-50 text-primary font-semibold"
                    : "text-ink hover:bg-neutral-50"
                }`}
              >
                {t.icon ? (
                  <span className="text-lg shrink-0" aria-hidden="true">
                    {t.icon}
                  </span>
                ) : (
                  <span className="w-6" aria-hidden="true" />
                )}
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
