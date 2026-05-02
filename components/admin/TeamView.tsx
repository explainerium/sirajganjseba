"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { UserPlus, Check, X, Loader2, Trash2, RefreshCw } from "lucide-react";
import { InviteAdminModal } from "@/components/admin/InviteAdminModal";
import { PermissionGate } from "@/components/admin/PermissionGate";
import {
  ADMIN_ROLE_OPTIONS,
  ROLE_BADGE_CLASSES,
  ROLE_LABELS,
  type AdminRole,
} from "@/lib/permissions";
import { useAdmin } from "@/app/admin/providers";

type AdminRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: AdminRole;
  is_active: boolean;
  invited_by_email: string | null;
  created_at: string;
  last_login: string | null;
};

type InvitationRow = {
  id: string;
  email: string;
  role: AdminRole;
  invited_by_email: string | null;
  expires_at: string;
  invitation_token: string;
  created_at: string;
};

type TeamViewProps = {
  admins: AdminRow[];
  invitations: InvitationRow[];
};

function initials(name: string | null, email: string) {
  const src = (name ?? email).trim();
  const parts = src.split(/\s+/).slice(0, 2);
  return (
    parts
      .map((p) => p[0] ?? "")
      .join("")
      .toUpperCase() || "?"
  );
}

function fmtDate(iso: string | null) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function daysUntil(iso: string): number {
  return Math.max(
    0,
    Math.ceil((new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
  );
}

export function TeamView({ admins, invitations }: TeamViewProps) {
  const router = useRouter();
  const me = useAdmin();
  const [tab, setTab] = useState<"active" | "invites">("active");
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function updateAdmin(
    id: string,
    patch: Partial<Pick<AdminRow, "role" | "is_active">>,
  ) {
    setPendingId(id);
    try {
      const res = await fetch(`/api/admin/team/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        alert(body?.error ?? "পরিবর্তন করা যায়নি");
        return;
      }
      startTransition(() => router.refresh());
    } finally {
      setPendingId(null);
    }
  }

  async function removeAdmin(id: string, email: string) {
    if (!confirm(`${email} কে ডিলিট করবেন? এই কাজটি undo করা যাবে না।`)) return;
    setPendingId(id);
    try {
      const res = await fetch(`/api/admin/team/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        alert(body?.error ?? "ডিলিট করা যায়নি");
        return;
      }
      startTransition(() => router.refresh());
    } finally {
      setPendingId(null);
    }
  }

  async function cancelInvite(id: string) {
    if (!confirm("এই আমন্ত্রণটি বাতিল করবেন?")) return;
    setPendingId(id);
    try {
      const res = await fetch(`/api/admin/invitations/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        alert(body?.error ?? "বাতিল করা যায়নি");
        return;
      }
      startTransition(() => router.refresh());
    } finally {
      setPendingId(null);
    }
  }

  async function copyInviteLink(token: string) {
    const link = `${window.location.origin}/admin/accept-invite?token=${token}`;
    try {
      await navigator.clipboard.writeText(link);
      alert("আমন্ত্রণ লিংক কপি হয়েছে");
    } catch {
      prompt("আমন্ত্রণ লিংক:", link);
    }
  }

  return (
    <div className="px-4 md:px-8 py-8">
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            অ্যাডমিন টিম
          </h1>
          <p className="mt-1 text-ink-muted">সক্রিয় টিম সদস্যদের তালিকা</p>
        </div>
        <PermissionGate permission="admins.invite">
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-4 py-2.5 min-h-[44px] rounded-xl hover:bg-primary-light"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            নতুন সদস্য আমন্ত্রণ করুন
          </button>
        </PermissionGate>
      </div>

      {/* Tabs */}
      <div className="border-b border-border mb-4 flex gap-2" role="tablist">
        {[
          { key: "active", label: `সক্রিয় সদস্য (${admins.length})` },
          { key: "invites", label: `আমন্ত্রণ পত্র (${invitations.length})` },
        ].map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.key as "active" | "invites")}
              className={`px-4 py-2.5 -mb-px border-b-2 text-sm font-medium transition-colors ${
                active
                  ? "border-primary text-primary"
                  : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "active" ? (
        <div className="bg-surface border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 text-ink-subtle text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-3">সদস্য</th>
                  <th className="text-left px-4 py-3">ভূমিকা</th>
                  <th className="text-left px-4 py-3">আমন্ত্রক</th>
                  <th className="text-left px-4 py-3">যোগদান</th>
                  <th className="text-left px-4 py-3">সর্বশেষ লগইন</th>
                  <th className="text-right px-4 py-3">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {admins.map((a) => {
                  const isSelf = a.id === me.id;
                  const rowBusy = pendingId === a.id || isPending;
                  return (
                    <tr key={a.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-primary-50 text-primary font-semibold flex items-center justify-center text-sm">
                            {initials(a.full_name, a.email)}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-ink">
                              {a.full_name ?? "—"}
                              {isSelf ? (
                                <span className="ml-1 text-[10px] uppercase text-ink-subtle">
                                  আপনি
                                </span>
                              ) : null}
                            </div>
                            <div className="text-xs text-ink-subtle truncate">
                              {a.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <PermissionGate
                          permission="admins.manage"
                          fallback={
                            <span
                              className={`inline-flex items-center text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ring-1 ${ROLE_BADGE_CLASSES[a.role]}`}
                            >
                              {ROLE_LABELS[a.role]}
                            </span>
                          }
                        >
                          <select
                            value={a.role}
                            disabled={rowBusy || isSelf}
                            onChange={(e) =>
                              updateAdmin(a.id, {
                                role: e.target.value as AdminRole,
                              })
                            }
                            className={`inline-flex items-center text-xs font-semibold px-2 py-1 rounded-lg ring-1 ${ROLE_BADGE_CLASSES[a.role]} disabled:opacity-50`}
                          >
                            {ADMIN_ROLE_OPTIONS.map((r) => (
                              <option key={r} value={r}>
                                {ROLE_LABELS[r]}
                              </option>
                            ))}
                          </select>
                        </PermissionGate>
                        {!a.is_active ? (
                          <div className="text-[10px] uppercase text-red-600 mt-1">
                            নিষ্ক্রিয়
                          </div>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {a.invited_by_email ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {fmtDate(a.created_at)}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {fmtDate(a.last_login)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end items-center gap-2">
                          <PermissionGate permission="admins.manage">
                            <button
                              type="button"
                              disabled={rowBusy || isSelf}
                              onClick={() =>
                                updateAdmin(a.id, { is_active: !a.is_active })
                              }
                              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border border-border hover:bg-neutral-50 disabled:opacity-40"
                            >
                              {rowBusy ? (
                                <Loader2
                                  className="h-3.5 w-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : a.is_active ? (
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Check
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              )}
                              {a.is_active ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}
                            </button>
                          </PermissionGate>
                          <PermissionGate permission="admins.delete">
                            <button
                              type="button"
                              disabled={rowBusy || isSelf}
                              onClick={() => removeAdmin(a.id, a.email)}
                              className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-40"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              ডিলিট
                            </button>
                          </PermissionGate>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-neutral-50 text-ink-subtle text-xs uppercase tracking-wide">
                <tr>
                  <th className="text-left px-4 py-3">ইমেইল</th>
                  <th className="text-left px-4 py-3">ভূমিকা</th>
                  <th className="text-left px-4 py-3">আমন্ত্রক</th>
                  <th className="text-left px-4 py-3">মেয়াদ</th>
                  <th className="text-right px-4 py-3">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {invitations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-10 text-center text-ink-subtle"
                    >
                      কোন অপেক্ষমাণ আমন্ত্রণ নেই।
                    </td>
                  </tr>
                ) : (
                  invitations.map((inv) => (
                    <tr key={inv.id}>
                      <td className="px-4 py-3 font-medium text-ink">
                        {inv.email}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ring-1 ${ROLE_BADGE_CLASSES[inv.role]}`}
                        >
                          {ROLE_LABELS[inv.role]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {inv.invited_by_email ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-ink-muted">
                        {daysUntil(inv.expires_at)} দিন বাকি
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end items-center gap-2">
                          <button
                            type="button"
                            onClick={() => copyInviteLink(inv.invitation_token)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border border-border hover:bg-neutral-50"
                          >
                            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                            লিংক কপি
                          </button>
                          <button
                            type="button"
                            disabled={pendingId === inv.id}
                            onClick={() => cancelInvite(inv.id)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-md border border-red-200 text-red-700 hover:bg-red-50 disabled:opacity-40"
                          >
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                            বাতিল
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <InviteAdminModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        currentRole={me.role}
      />
    </div>
  );
}
