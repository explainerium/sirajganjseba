"use client";

import { Check } from "lucide-react";

const STEPS: Array<{ key: 1 | 2 | 3; label: string }> = [
  { key: 1, label: "সেবার ধরন" },
  { key: 2, label: "কোনটি?" },
  { key: 3, label: "সমস্যা" },
];

export function ReportProgress({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol
      aria-label="অগ্রগতি"
      className="flex items-center gap-2 md:gap-3 mb-8"
    >
      {STEPS.map((step, i) => {
        const done = step.key < current;
        const active = step.key === current;
        return (
          <li
            key={step.key}
            className="flex items-center gap-2 md:gap-3 flex-1 min-w-0"
          >
            <div
              className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-colors ${
                done
                  ? "bg-success text-white"
                  : active
                    ? "bg-primary text-white ring-4 ring-primary/20"
                    : "bg-neutral-100 text-ink-subtle"
              }`}
            >
              {done ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                step.key
              )}
            </div>
            <span
              className={`text-sm truncate ${active ? "text-ink font-medium" : "text-ink-subtle"}`}
            >
              {step.label}
            </span>
            {i < STEPS.length - 1 ? (
              <div
                aria-hidden="true"
                className={`flex-1 h-[2px] rounded-full ${done ? "bg-success" : "bg-neutral-200"}`}
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
