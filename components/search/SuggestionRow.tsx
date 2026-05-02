"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Suggestion, SearchType } from "@/app/api/autocomplete/route";

const BADGE_COLORS: Record<Exclude<SearchType, "all">, string> = {
  doctor: "bg-blue-50 text-blue-700 ring-blue-100",
  hospital: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  specialty: "bg-violet-50 text-violet-700 ring-violet-100",
  gov: "bg-amber-50 text-amber-700 ring-amber-100",
  utility: "bg-yellow-50 text-yellow-700 ring-yellow-100",
  ambulance: "bg-sky-50 text-sky-700 ring-sky-100",
  blood_bank: "bg-rose-50 text-rose-700 ring-rose-100",
  emergency: "bg-red-50 text-red-700 ring-red-100",
};

type SuggestionRowProps = {
  suggestion: Suggestion;
  active?: boolean;
  delayMs?: number;
  onSelect?: () => void;
  onMouseEnter?: () => void;
  id?: string;
};

export function SuggestionRow({
  suggestion,
  active = false,
  delayMs = 0,
  onSelect,
  onMouseEnter,
  id,
}: SuggestionRowProps) {
  const badgeClass =
    suggestion.type === "all"
      ? "bg-primary-50 text-primary ring-primary/10"
      : BADGE_COLORS[suggestion.type];

  return (
    <Link
      id={id}
      href={suggestion.href}
      role="option"
      aria-selected={active}
      onClick={onSelect}
      onMouseEnter={onMouseEnter}
      style={{ animationDelay: `${delayMs}ms` }}
      className={`group flex items-center gap-3 px-4 py-3 anim-fade-up transition-colors text-left ${
        active ? "bg-primary-50" : "hover:bg-ink/[0.03]"
      }`}
    >
      <div
        className={`shrink-0 w-12 h-12 rounded-full ring-1 flex items-center justify-center text-xl ${badgeClass}`}
        aria-hidden="true"
      >
        {suggestion.icon}
      </div>
      <div className="flex-1 min-w-0 text-left">
        <div className="font-semibold text-ink truncate text-left">
          {suggestion.label}
        </div>
        {suggestion.sublabel ? (
          <div className="text-sm text-ink-muted truncate text-left">
            {suggestion.sublabel}
          </div>
        ) : null}
      </div>
      <ChevronRight
        className={`h-4 w-4 text-ink-subtle transition-all ${
          active
            ? "opacity-100 translate-x-0"
            : "opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0"
        }`}
        aria-hidden="true"
      />
    </Link>
  );
}
