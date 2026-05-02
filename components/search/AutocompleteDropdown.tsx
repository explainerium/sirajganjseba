"use client";

import { SearchX } from "lucide-react";
import { SuggestionRow } from "@/components/search/SuggestionRow";
import type { SearchType, Suggestion } from "@/app/api/autocomplete/route";

const GROUP_LABELS: Record<Exclude<SearchType, "all">, string> = {
  doctor: "ডাক্তার",
  hospital: "হাসপাতাল",
  specialty: "বিশেষত্ব",
  gov: "সরকারি অফিস",
  utility: "ইউটিলিটি",
  ambulance: "অ্যাম্বুলেন্স",
  blood_bank: "রক্ত সংগ্রহ",
  emergency: "জরুরি নম্বর",
};

const GROUP_ORDER: Array<Exclude<SearchType, "all">> = [
  "doctor",
  "specialty",
  "hospital",
  "gov",
  "utility",
  "ambulance",
  "blood_bank",
  "emergency",
];

type AutocompleteDropdownProps = {
  suggestions: Suggestion[];
  activeIndex: number;
  loading: boolean;
  type: SearchType;
  query: string;
  listboxId: string;
  onSelect: () => void;
  onHover: (i: number) => void;
};

export function AutocompleteDropdown({
  suggestions,
  activeIndex,
  loading,
  type,
  query,
  listboxId,
  onSelect,
  onHover,
}: AutocompleteDropdownProps) {
  const grouped = type === "all";

  return (
    <div
      className="absolute z-30 top-[calc(100%+8px)] left-0 right-0 bg-surface border border-border rounded-2xl shadow-2xl overflow-hidden anim-slide-down text-left"
      role="presentation"
    >
      {loading && suggestions.length === 0 ? (
        <ul id={listboxId} role="listbox" className="py-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <li key={i} className="flex items-center gap-3 px-4 py-3">
              <div className="w-12 h-12 rounded-full bg-border/40 animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-2/3 bg-border/40 rounded animate-pulse" />
                <div className="h-3 w-1/3 bg-border/30 rounded animate-pulse" />
              </div>
            </li>
          ))}
        </ul>
      ) : suggestions.length === 0 ? (
        <div className="px-6 py-10 text-center">
          <SearchX
            className="mx-auto h-8 w-8 text-ink-subtle"
            aria-hidden="true"
          />
          <p className="mt-2 text-sm text-ink-muted">
            কোন ফলাফল পাওয়া যায়নি
          </p>
          <p className="mt-1 text-xs text-ink-subtle">
            &laquo;{query}&raquo; দিয়ে কিছু মেলেনি
          </p>
        </div>
      ) : grouped ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="অনুসন্ধানের ফলাফল"
          className="max-h-[400px] overflow-y-auto"
        >
          {(() => {
            let runningIndex = 0;
            return GROUP_ORDER.map((groupType) => {
              const inGroup = suggestions.filter((s) => s.type === groupType);
              if (inGroup.length === 0) return null;
              const startIndex = runningIndex;
              runningIndex += inGroup.length;
              return (
                <li key={groupType} className="py-1">
                  <div className="px-4 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    {GROUP_LABELS[groupType]}
                  </div>
                  <ul role="group">
                    {inGroup.map((s, i) => {
                      const idx = startIndex + i;
                      return (
                        <li key={s.id}>
                          <SuggestionRow
                            id={`seba-suggestion-${idx}`}
                            suggestion={s}
                            active={idx === activeIndex}
                            delayMs={idx * 40}
                            onSelect={onSelect}
                            onMouseEnter={() => onHover(idx)}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </li>
              );
            });
          })()}
        </ul>
      ) : (
        <ul
          id={listboxId}
          role="listbox"
          aria-label="অনুসন্ধানের ফলাফল"
          className="max-h-[400px] overflow-y-auto py-1"
        >
          {suggestions.map((s, i) => (
            <li key={s.id}>
              <SuggestionRow
                id={`seba-suggestion-${i}`}
                suggestion={s}
                active={i === activeIndex}
                delayMs={i * 40}
                onSelect={onSelect}
                onMouseEnter={() => onHover(i)}
              />
            </li>
          ))}
        </ul>
      )}

      <div className="border-t border-border px-4 py-2.5 bg-ink/[0.015] text-[11px] text-ink-subtle flex items-center justify-between">
        <span>Enter চাপুন বা নিচের ফলাফল বেছে নিন</span>
        <span className="hidden sm:inline-flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-surface border border-border text-[10px] font-semibold">
            ↑↓
          </kbd>
          <span>navigate</span>
          <kbd className="ml-2 px-1.5 py-0.5 rounded bg-surface border border-border text-[10px] font-semibold">
            esc
          </kbd>
          <span>বন্ধ</span>
        </span>
      </div>
    </div>
  );
}
