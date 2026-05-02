"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { DynamicIcon } from "@/components/layout/DynamicIcon";

export type MenuItemDTO = {
  id: number;
  menu_id: number;
  parent_id: number | null;
  label_bn: string;
  label_en: string | null;
  url: string;
  icon: string | null;
  open_in_new_tab: boolean;
  is_visible: boolean;
  display_order: number;
  required_role: string | null;
};

export type MenuDTO = {
  id: number;
  menu_key: string;
  name_bn: string;
  name_en: string | null;
  location: string;
  is_active: boolean;
};

type Editable = MenuItemDTO & { __tempId?: string };

let tempCounter = 0;
function newTempItem(menuId: number, order: number): Editable {
  tempCounter += 1;
  return {
    id: -tempCounter,
    menu_id: menuId,
    parent_id: null,
    label_bn: "",
    label_en: "",
    url: "/",
    icon: "",
    open_in_new_tab: false,
    is_visible: true,
    display_order: order,
    required_role: null,
    __tempId: `t-${tempCounter}`,
  };
}

type Props = {
  menu: MenuDTO;
  initialItems: MenuItemDTO[];
};

export function MenuEditor({ menu, initialItems }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const [menuName, setMenuName] = useState(menu.name_bn);
  const [menuActive, setMenuActive] = useState(menu.is_active);
  const [items, setItems] = useState<Editable[]>(
    [...initialItems]
      .sort((a, b) => a.display_order - b.display_order)
      .map((it) => ({ ...it })),
  );

  const isDirty = useMemo(() => {
    if (menuName !== menu.name_bn) return true;
    if (menuActive !== menu.is_active) return true;
    if (items.length !== initialItems.length) return true;
    return items.some((it, idx) => {
      const init = initialItems.find((x) => x.id === it.id);
      if (!init) return true;
      if (it.label_bn !== init.label_bn) return true;
      if ((it.label_en ?? "") !== (init.label_en ?? "")) return true;
      if (it.url !== init.url) return true;
      if ((it.icon ?? "") !== (init.icon ?? "")) return true;
      if (it.open_in_new_tab !== init.open_in_new_tab) return true;
      if (it.is_visible !== init.is_visible) return true;
      if (it.display_order !== idx + 1) return true;
      return false;
    });
  }, [menuName, menuActive, items, menu, initialItems]);

  function move(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[idx], next[target]] = [next[target], next[idx]];
    setItems(next);
  }

  function update<K extends keyof Editable>(idx: number, key: K, value: Editable[K]) {
    setItems((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [key]: value };
      return next;
    });
  }

  function addItem() {
    setItems((prev) => [...prev, newTempItem(menu.id, prev.length + 1)]);
  }

  function removeItem(idx: number) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  async function onSave(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSavedAt(null);

    for (const it of items) {
      if (!it.label_bn.trim()) {
        setBusy(false);
        setError("প্রতিটি আইটেমের বাংলা লেবেল আবশ্যক");
        return;
      }
      if (!it.url.trim()) {
        setBusy(false);
        setError(`${it.label_bn}: URL আবশ্যক`);
        return;
      }
    }

    const payload = {
      menu: { name_bn: menuName.trim(), is_active: menuActive },
      items: items.map((it, idx) => ({
        id: it.id < 0 ? null : it.id,
        label_bn: it.label_bn.trim(),
        label_en: it.label_en?.trim() || null,
        url: it.url.trim(),
        icon: it.icon?.trim() || null,
        open_in_new_tab: it.open_in_new_tab,
        is_visible: it.is_visible,
        display_order: idx + 1,
        required_role: it.required_role,
      })),
    };

    const res = await fetch(`/api/admin/navigation/${menu.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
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

  return (
    <form onSubmit={onSave} className="space-y-4">
      <section className="bg-surface border border-border rounded-2xl p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-semibold text-ink mb-1">
              মেনু নাম
            </label>
            <input
              type="text"
              value={menuName}
              onChange={(e) => setMenuName(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex items-end">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={menuActive}
                onChange={(e) => setMenuActive(e.target.checked)}
                className="w-4 h-4 accent-primary"
              />
              <span className="text-sm text-ink">সক্রিয়</span>
            </label>
          </div>
        </div>
      </section>

      <ul className="space-y-3">
        {items.map((it, idx) => (
          <li
            key={it.__tempId ?? it.id}
            className="bg-surface border border-border rounded-2xl p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex flex-col gap-1 pt-1">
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
                  disabled={idx === items.length - 1}
                  aria-label="নিচে"
                  className="p-1 text-ink-subtle hover:text-primary disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    লেবেল (বাংলা) *
                  </label>
                  <input
                    type="text"
                    value={it.label_bn}
                    onChange={(e) => update(idx, "label_bn", e.target.value)}
                    className="w-full min-h-[36px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    লেবেল (English)
                  </label>
                  <input
                    type="text"
                    value={it.label_en ?? ""}
                    onChange={(e) => update(idx, "label_en", e.target.value)}
                    className="w-full min-h-[36px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-ink mb-1">
                    URL *
                  </label>
                  <input
                    type="text"
                    value={it.url}
                    onChange={(e) => update(idx, "url", e.target.value)}
                    placeholder="/"
                    className="w-full min-h-[36px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink mb-1">
                    আইকন (lucide name)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={it.icon ?? ""}
                      onChange={(e) => update(idx, "icon", e.target.value)}
                      placeholder="যেমন: Home"
                      className="flex-1 min-h-[36px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary font-mono"
                    />
                    <span
                      aria-label="আইকন প্রিভিউ"
                      className="shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-lg border border-border text-ink-muted"
                    >
                      <DynamicIcon
                        name={it.icon}
                        className="h-4 w-4"
                        fallback="•"
                      />
                    </span>
                  </div>
                </div>
                <div className="flex items-end gap-4">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={it.is_visible}
                      onChange={(e) => update(idx, "is_visible", e.target.checked)}
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-xs text-ink">দৃশ্যমান</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={it.open_in_new_tab}
                      onChange={(e) =>
                        update(idx, "open_in_new_tab", e.target.checked)
                      }
                      className="w-4 h-4 accent-primary"
                    />
                    <span className="text-xs text-ink">নতুন ট্যাবে</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    aria-label="মুছুন"
                    className="ml-auto p-1.5 text-red-600 hover:bg-red-50 rounded-md"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={addItem}
        className="w-full inline-flex items-center justify-center gap-2 border border-dashed border-border text-ink-muted hover:text-primary hover:border-primary py-3 rounded-2xl text-sm"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        আইটেম যোগ করুন
      </button>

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
