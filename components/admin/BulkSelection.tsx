"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  CheckCheck,
  Loader2,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";

type EntityType =
  | "doctor"
  | "hospital"
  | "gov_office"
  | "utility"
  | "ambulance"
  | "blood_bank";

export type BulkAction =
  | "activate"
  | "deactivate"
  | "verify"
  | "unverify"
  | "delete"
  | "restore";

type Ctx = {
  entityType: EntityType;
  pageIds: string[];
  selected: Set<string>;
  toggle: (id: string) => void;
  toggleAll: () => void;
  clear: () => void;
  isAllSelected: boolean;
};

const BulkContext = createContext<Ctx | null>(null);

type ProviderProps = {
  entityType: EntityType;
  pageIds: string[];
  permissions: Partial<Record<BulkAction, boolean>>;
  children: ReactNode;
};

export function BulkSelectionProvider({
  entityType,
  pageIds,
  permissions,
  children,
}: ProviderProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const toggle = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleAll = useCallback(() => {
    setSelected((prev) => {
      const allOnPage = pageIds.every((id) => prev.has(id));
      if (allOnPage) {
        const next = new Set(prev);
        pageIds.forEach((id) => next.delete(id));
        return next;
      }
      const next = new Set(prev);
      pageIds.forEach((id) => next.add(id));
      return next;
    });
  }, [pageIds]);

  const clear = useCallback(() => setSelected(new Set()), []);

  const isAllSelected =
    pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  const value = useMemo<Ctx>(
    () => ({ entityType, pageIds, selected, toggle, toggleAll, clear, isAllSelected }),
    [entityType, pageIds, selected, toggle, toggleAll, clear, isAllSelected],
  );

  async function run(action: BulkAction) {
    if (selected.size === 0) return;
    const confirmMessages: Partial<Record<BulkAction, string>> = {
      delete: `নিশ্চিতভাবে ${selected.size} টি আইটেম স্থায়ীভাবে ডিলিট করতে চান?`,
      deactivate: `${selected.size} টি নিষ্ক্রিয় করতে চান?`,
    };
    if (confirmMessages[action] && !confirm(confirmMessages[action] as string)) {
      return;
    }

    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity_type: entityType,
        entity_ids: Array.from(selected),
        action,
      }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(body?.error ?? "অ্যাকশন ব্যর্থ");
      return;
    }
    clear();
    startTransition(() => router.refresh());
  }

  const count = selected.size;
  const showBar = count > 0;

  return (
    <BulkContext.Provider value={value}>
      {children}
      {showBar ? (
        <div
          role="region"
          aria-label="বাল্ক অ্যাকশন"
          className="fixed bottom-4 inset-x-4 md:inset-x-auto md:right-6 md:left-auto z-40 max-w-3xl mx-auto md:mx-0 bg-ink text-white rounded-2xl shadow-2xl p-3 md:p-4"
        >
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3">
              <span className="font-semibold text-sm md:text-base">
                {count} টি নির্বাচিত
              </span>
              <button
                type="button"
                onClick={clear}
                className="text-xs text-white/70 hover:text-white inline-flex items-center gap-1"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                বাতিল
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {permissions.verify ? (
                <button
                  type="button"
                  onClick={() => run("verify")}
                  disabled={busy || isPending}
                  className="inline-flex items-center gap-1.5 text-xs md:text-sm bg-success/90 hover:bg-success text-white font-semibold px-3 py-2 min-h-[36px] rounded-lg disabled:opacity-60"
                >
                  <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  যাচাই
                </button>
              ) : null}
              {permissions.activate ? (
                <button
                  type="button"
                  onClick={() => run("activate")}
                  disabled={busy || isPending}
                  className="inline-flex items-center gap-1.5 text-xs md:text-sm bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-2 min-h-[36px] rounded-lg disabled:opacity-60"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  সক্রিয়
                </button>
              ) : null}
              {permissions.deactivate ? (
                <button
                  type="button"
                  onClick={() => run("deactivate")}
                  disabled={busy || isPending}
                  className="inline-flex items-center gap-1.5 text-xs md:text-sm bg-amber-600 hover:bg-amber-700 text-white font-semibold px-3 py-2 min-h-[36px] rounded-lg disabled:opacity-60"
                >
                  নিষ্ক্রিয়
                </button>
              ) : null}
              {permissions.restore ? (
                <button
                  type="button"
                  onClick={() => run("restore")}
                  disabled={busy || isPending}
                  className="inline-flex items-center gap-1.5 text-xs md:text-sm bg-sky-600 hover:bg-sky-700 text-white font-semibold px-3 py-2 min-h-[36px] rounded-lg disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  পুনরুদ্ধার
                </button>
              ) : null}
              {permissions.delete ? (
                <button
                  type="button"
                  onClick={() => run("delete")}
                  disabled={busy || isPending}
                  className="inline-flex items-center gap-1.5 text-xs md:text-sm bg-red-600 hover:bg-red-700 text-white font-semibold px-3 py-2 min-h-[36px] rounded-lg disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ডিলিট
                </button>
              ) : null}
              {busy || isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
            </div>
          </div>
          {error ? (
            <div className="mt-2 flex items-start gap-2 text-xs text-red-200">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              {error}
            </div>
          ) : null}
        </div>
      ) : null}
    </BulkContext.Provider>
  );
}

function useBulk() {
  const ctx = useContext(BulkContext);
  if (!ctx) throw new Error("BulkSelection: missing provider");
  return ctx;
}

export function BulkSelectAll({ className }: { className?: string }) {
  const { isAllSelected, toggleAll, pageIds } = useBulk();
  if (pageIds.length === 0) return null;
  return (
    <input
      type="checkbox"
      checked={isAllSelected}
      onChange={toggleAll}
      aria-label="সব নির্বাচন"
      className={`w-4 h-4 accent-primary cursor-pointer ${className ?? ""}`}
    />
  );
}

export function BulkRowCheckbox({ id, label }: { id: string; label?: string }) {
  const { selected, toggle } = useBulk();
  return (
    <input
      type="checkbox"
      checked={selected.has(id)}
      onChange={() => toggle(id)}
      onClick={(e) => e.stopPropagation()}
      aria-label={label ?? "নির্বাচন"}
      className="w-4 h-4 accent-primary cursor-pointer"
    />
  );
}
