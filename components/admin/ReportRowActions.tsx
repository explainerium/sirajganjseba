"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Check, X, CheckCircle2, Loader2 } from "lucide-react";

type Props = {
  reportId: string;
  currentStatus: string;
};

type Mode = null | "resolve" | "reject";

export function ReportRowActions({ reportId, currentStatus }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<Mode>(null);
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();

  async function patch(
    status: "verified" | "resolved" | "rejected",
    admin_notes?: string,
  ) {
    setBusy(true);
    const res = await fetch(`/api/admin/reports/${reportId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, admin_notes: admin_notes ?? null }),
    });
    setBusy(false);
    if (!res.ok) {
      const b = await res.json().catch(() => ({}));
      alert(b?.error ?? "পরিবর্তন করা যায়নি");
      return;
    }
    setMode(null);
    setNotes("");
    startTransition(() => router.refresh());
  }

  if (mode) {
    return (
      <div className="space-y-2 min-w-[220px]">
        <textarea
          autoFocus
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={
            mode === "resolve"
              ? "কীভাবে সমাধান হয়েছে?"
              : "কেন বাতিল করা হয়েছে?"
          }
          className="w-full px-2 py-1.5 rounded-md border border-border text-xs focus:outline-none focus:ring-2 focus:ring-primary"
        />
        <div className="flex gap-1.5">
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              patch(mode === "resolve" ? "resolved" : "rejected", notes)
            }
            className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-primary text-white font-medium hover:bg-primary-light disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            ) : null}
            নিশ্চিত
          </button>
          <button
            type="button"
            onClick={() => {
              setMode(null);
              setNotes("");
            }}
            className="text-xs px-2 py-1 rounded-md border border-border hover:bg-neutral-50"
          >
            বাতিল
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {currentStatus === "pending" ? (
        <button
          type="button"
          disabled={busy || isPending}
          onClick={() => patch("verified")}
          className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-amber-50 text-amber-700 hover:bg-amber-100"
        >
          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
          যাচাই
        </button>
      ) : null}
      {currentStatus !== "resolved" ? (
        <button
          type="button"
          disabled={busy || isPending}
          onClick={() => setMode("resolve")}
          className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
        >
          <Check className="h-3 w-3" aria-hidden="true" />
          সমাধান
        </button>
      ) : null}
      {currentStatus !== "rejected" ? (
        <button
          type="button"
          disabled={busy || isPending}
          onClick={() => setMode("reject")}
          className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-red-50 text-red-700 hover:bg-red-100"
        >
          <X className="h-3 w-3" aria-hidden="true" />
          বাতিল
        </button>
      ) : null}
    </div>
  );
}
