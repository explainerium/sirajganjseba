"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Loader2,
} from "lucide-react";

export type SectionDTO = {
  id: number;
  page_key: string;
  section_key: string;
  section_label_bn: string;
  section_label_en: string | null;
  is_visible: boolean;
  display_order: number;
};

type Props = {
  pageKey: string;
  initialSections: SectionDTO[];
};

export function PageSectionsEditor({ pageKey, initialSections }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const [sections, setSections] = useState<SectionDTO[]>(
    [...initialSections]
      .sort((a, b) => a.display_order - b.display_order)
      .map((s) => ({ ...s })),
  );

  const isDirty = useMemo(() => {
    if (sections.length !== initialSections.length) return true;
    return sections.some((s, idx) => {
      const init = initialSections.find((i) => i.id === s.id);
      if (!init) return true;
      if (s.is_visible !== init.is_visible) return true;
      if (s.display_order !== idx + 1) return true;
      return false;
    });
  }, [sections, initialSections]);

  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    [next[idx], next[target]] = [next[target], next[idx]];
    setSections(next);
  }

  function toggleVisible(idx: number, value: boolean) {
    setSections((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], is_visible: value };
      return next;
    });
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSavedAt(null);

    const payload = {
      sections: sections.map((s, idx) => ({
        id: s.id,
        section_key: s.section_key,
        is_visible: s.is_visible,
        display_order: idx + 1,
      })),
    };

    const res = await fetch(
      `/api/admin/pages/${encodeURIComponent(pageKey)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(body?.error ?? "সংরক্ষণ ব্যর্থ");
      return;
    }
    setSavedAt(Date.now());
    startTransition(() => router.refresh());
  }

  return (
    <form onSubmit={onSave} className="space-y-3">
      <ul className="space-y-3">
        {sections.map((s, idx) => (
          <li
            key={s.id}
            className="bg-surface border border-border rounded-2xl p-4 flex items-center gap-3"
          >
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                aria-label="উপরে"
                className="p-1 text-ink-subtle hover:text-primary disabled:opacity-30"
              >
                <ArrowUp className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === sections.length - 1}
                aria-label="নিচে"
                className="p-1 text-ink-subtle hover:text-primary disabled:opacity-30"
              >
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-ink">{s.section_label_bn}</div>
              <div className="text-xs text-ink-subtle font-mono">
                {s.section_key}
              </div>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={s.is_visible}
                onChange={(e) => toggleVisible(idx, e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <span className="text-sm text-ink">দৃশ্যমান</span>
            </label>
          </li>
        ))}
      </ul>

      {error ? (
        <div className="flex items-start gap-2 rounded-xl border-l-4 border-emergency bg-emergency-bg px-4 py-3 text-sm text-ink">
          <AlertTriangle
            className="h-4 w-4 text-emergency shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>{error}</div>
        </div>
      ) : null}

      {savedAt ? (
        <div className="flex items-center gap-2 rounded-xl border-l-4 border-success bg-success/5 px-4 py-3 text-sm text-ink">
          <Check className="h-4 w-4 text-success" aria-hidden="true" />
          সংরক্ষণ করা হয়েছে
        </div>
      ) : null}

      <div className="sticky bottom-0 bg-gradient-to-t from-neutral-50 via-neutral-50/95 to-transparent px-4 py-4 -mx-4 border-t border-border/60 flex items-center justify-end gap-2">
        <button
          type="submit"
          disabled={busy || isPending || !isDirty}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-primary text-white font-semibold hover:bg-primary-light disabled:opacity-60"
        >
          {busy || isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : null}
          {busy ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
        </button>
      </div>
    </form>
  );
}
