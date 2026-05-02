"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Loader2 } from "lucide-react";

export type SettingType =
  | "text"
  | "number"
  | "boolean"
  | "json"
  | "array"
  | "image_url";

export type SettingDTO = {
  id: number;
  setting_key: string;
  setting_value: unknown;
  setting_type: SettingType;
  category: string;
  label_bn: string;
  label_en: string | null;
  description_bn: string | null;
  is_public: boolean;
  display_order: number;
};

const CATEGORY_LABELS_BN: Record<string, string> = {
  general: "সাধারণ",
  contact: "যোগাযোগ",
  emergency: "জরুরি",
  footer: "ফুটার",
  social: "সোশ্যাল",
  system: "সিস্টেম",
  homepage: "হোমপেজ",
};

type Local = Record<string, string | boolean | number>;

function toLocal(s: SettingDTO): string | boolean | number {
  if (s.setting_type === "boolean") {
    return typeof s.setting_value === "boolean" ? s.setting_value : false;
  }
  if (s.setting_type === "number") {
    return typeof s.setting_value === "number" ? s.setting_value : 0;
  }
  if (s.setting_type === "json") {
    try {
      return JSON.stringify(s.setting_value, null, 2);
    } catch {
      return "";
    }
  }
  if (s.setting_type === "array") {
    return Array.isArray(s.setting_value)
      ? (s.setting_value as unknown[]).map((v) => String(v)).join(", ")
      : "";
  }
  return typeof s.setting_value === "string" ? s.setting_value : "";
}

function fromLocal(
  type: SettingType,
  raw: string | boolean | number,
): { ok: true; value: unknown } | { ok: false; error: string } {
  if (type === "boolean") return { ok: true, value: Boolean(raw) };
  if (type === "number") {
    const n = Number(raw);
    if (Number.isNaN(n)) return { ok: false, error: "অবৈধ সংখ্যা" };
    return { ok: true, value: n };
  }
  if (type === "json") {
    try {
      return { ok: true, value: JSON.parse(String(raw)) };
    } catch (e) {
      return { ok: false, error: `অবৈধ JSON: ${(e as Error).message}` };
    }
  }
  if (type === "array") {
    const arr = String(raw)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return { ok: true, value: arr };
  }
  return { ok: true, value: String(raw) };
}

type Props = {
  settings: SettingDTO[];
  canUpdate: boolean;
};

export function SiteSettingsForm({ settings, canUpdate }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map = new Map<string, SettingDTO[]>();
    settings.forEach((s) => {
      const list = map.get(s.category) ?? [];
      list.push(s);
      map.set(s.category, list);
    });
    map.forEach((arr) =>
      arr.sort((a, b) => a.display_order - b.display_order),
    );
    return map;
  }, [settings]);

  const categories = useMemo(() => Array.from(grouped.keys()), [grouped]);
  const [activeCategory, setActiveCategory] = useState<string>(
    categories[0] ?? "general",
  );

  const initial: Local = useMemo(() => {
    const m: Local = {};
    settings.forEach((s) => {
      m[s.setting_key] = toLocal(s);
    });
    return m;
  }, [settings]);

  const [values, setValues] = useState<Local>(initial);

  const isDirty = useMemo(() => {
    return Object.keys(initial).some((k) => initial[k] !== values[k]);
  }, [initial, values]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!canUpdate) {
      setError("সংরক্ষণ করার অনুমতি নেই");
      return;
    }
    setBusy(true);
    setError(null);
    setSavedAt(null);

    const updates: Array<{ setting_key: string; setting_value: unknown }> = [];
    for (const s of settings) {
      const cur = values[s.setting_key];
      if (cur === initial[s.setting_key]) continue;
      const parsed = fromLocal(s.setting_type, cur);
      if (!parsed.ok) {
        setBusy(false);
        setError(`${s.label_bn}: ${parsed.error}`);
        return;
      }
      updates.push({ setting_key: s.setting_key, setting_value: parsed.value });
    }

    if (updates.length === 0) {
      setBusy(false);
      return;
    }

    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ updates }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(body?.error ?? "সংরক্ষণ ব্যর্থ");
      return;
    }
    setSavedAt(Date.now());
    startTransition(() => router.refresh());
  }

  function setValue(key: string, v: string | boolean | number) {
    setValues((prev) => ({ ...prev, [key]: v }));
  }

  return (
    <form onSubmit={onSave} className="space-y-5">
      <nav
        role="tablist"
        aria-label="সেটিং বিভাগ"
        className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-2 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]"
      >
        {categories.map((c) => {
          const active = c === activeCategory;
          return (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(c)}
              className={`shrink-0 inline-flex items-center px-4 py-2 min-h-[40px] rounded-full text-sm font-medium border transition-all ${
                active
                  ? "bg-primary text-white border-primary shadow-sm"
                  : "bg-surface border-border text-ink-muted hover:text-primary hover:border-primary/30"
              }`}
            >
              {CATEGORY_LABELS_BN[c] ?? c}
            </button>
          );
        })}
      </nav>

      {(grouped.get(activeCategory) ?? []).map((s) => (
        <FieldRow
          key={s.setting_key}
          setting={s}
          value={values[s.setting_key]}
          onChange={(v) => setValue(s.setting_key, v)}
          disabled={!canUpdate || busy}
        />
      ))}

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
          <Check
            className="h-4 w-4 text-success shrink-0"
            aria-hidden="true"
          />
          সংরক্ষণ করা হয়েছে
        </div>
      ) : null}

      <div className="sticky bottom-0 bg-gradient-to-t from-neutral-50 via-neutral-50/95 to-transparent px-4 py-4 -mx-4 border-t border-border/60 flex items-center justify-end gap-2">
        <button
          type="submit"
          disabled={!canUpdate || busy || !isDirty}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-primary text-white font-semibold hover:bg-primary-light disabled:opacity-60"
        >
          {busy || isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : null}
          {busy ? "সংরক্ষণ হচ্ছে..." : "সব সংরক্ষণ করুন"}
        </button>
      </div>
    </form>
  );
}

function FieldRow({
  setting,
  value,
  onChange,
  disabled,
}: {
  setting: SettingDTO;
  value: string | boolean | number;
  onChange: (v: string | boolean | number) => void;
  disabled?: boolean;
}) {
  const id = `set-${setting.setting_key}`;
  return (
    <div className="bg-surface border border-border rounded-2xl p-4 md:p-5">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-ink mb-1"
      >
        {setting.label_bn}
        {setting.label_en ? (
          <span className="text-ink-subtle font-normal text-xs ml-2">
            ({setting.label_en})
          </span>
        ) : null}
      </label>
      {setting.description_bn ? (
        <p className="text-xs text-ink-muted mb-2">{setting.description_bn}</p>
      ) : null}

      {setting.setting_type === "boolean" ? (
        <label className="inline-flex items-center gap-2 cursor-pointer">
          <input
            id={id}
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            disabled={disabled}
            className="w-4 h-4 accent-primary"
          />
          <span className="text-sm text-ink">
            {Boolean(value) ? "চালু" : "বন্ধ"}
          </span>
        </label>
      ) : setting.setting_type === "number" ? (
        <input
          id={id}
          type="number"
          value={Number(value)}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
        />
      ) : setting.setting_type === "json" ? (
        <textarea
          id={id}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          rows={6}
          className="w-full px-3 py-2 rounded-lg border border-border font-mono text-xs focus:outline-none focus:ring-2 focus:ring-primary"
        />
      ) : setting.setting_type === "array" ? (
        <input
          id={id}
          type="text"
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="কমা দিয়ে আলাদা করুন"
          className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
        />
      ) : (
        <input
          id={id}
          type={setting.setting_type === "image_url" ? "url" : "text"}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
        />
      )}

      {!setting.is_public ? (
        <p className="mt-2 text-[11px] text-ink-subtle">
          🔒 অভ্যন্তরীণ — শুধুমাত্র অ্যাডমিন দেখতে পারবেন
        </p>
      ) : null}
    </div>
  );
}
