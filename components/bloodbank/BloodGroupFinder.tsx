"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { X } from "lucide-react";
import { BLOOD_GROUPS } from "@/lib/format";

export function BloodGroupFinder() {
  const router = useRouter();
  const params = useSearchParams();
  const active = params.get("group");
  const [isPending, startTransition] = useTransition();

  function pick(key: string) {
    const next = new URLSearchParams(params.toString());
    if (active === key) {
      next.delete("group");
    } else {
      next.set("group", key);
    }
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `/blood-banks?${qs}` : "/blood-banks");
    });
  }

  function clear() {
    const next = new URLSearchParams(params.toString());
    next.delete("group");
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `/blood-banks?${qs}` : "/blood-banks");
    });
  }

  return (
    <section
      aria-label="রক্তের গ্রুপ অনুযায়ী খুঁজুন"
      className="bg-emergency-bg border-l-4 border-emergency rounded-2xl p-5 md:p-6 mb-6"
    >
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h2 className="font-display text-xl md:text-2xl font-bold text-ink">
            রক্তের গ্রুপ অনুযায়ী খুঁজুন
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            যে গ্রুপ প্রয়োজন তা বেছে নিন — শুধু সেই গ্রুপ আছে এমন কেন্দ্র দেখানো হবে।
          </p>
        </div>
        {active ? (
          <button
            type="button"
            onClick={clear}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-emergency"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            ফিল্টার সরান
          </button>
        ) : null}
      </div>

      <div className="mt-4 grid grid-cols-4 md:grid-cols-8 gap-2">
        {BLOOD_GROUPS.map((g) => {
          const selected = active === g.key;
          return (
            <button
              key={g.key}
              type="button"
              onClick={() => pick(g.key)}
              disabled={isPending}
              aria-pressed={selected}
              className={`min-h-[56px] rounded-xl font-display text-2xl font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emergency focus-visible:ring-offset-2 ${
                selected
                  ? "bg-emergency text-white shadow-md scale-105"
                  : "bg-surface text-emergency border border-emergency/20 hover:bg-emergency/10"
              }`}
            >
              {g.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
