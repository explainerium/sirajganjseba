"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  AlertTriangle,
  X,
} from "lucide-react";
import {
  ADMIN_ROLE_OPTIONS,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  type AdminRole,
} from "@/lib/permissions";

type InviteAdminModalProps = {
  open: boolean;
  onClose: () => void;
  currentRole: AdminRole;
};

type Stage =
  | { kind: "form" }
  | { kind: "submitting" }
  | { kind: "done"; link: string; email: string; role: AdminRole }
  | { kind: "error"; message: string };

export function InviteAdminModal({
  open,
  onClose,
  currentRole,
}: InviteAdminModalProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("editor");
  const [message, setMessage] = useState("");
  const [stage, setStage] = useState<Stage>({ kind: "form" });
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      // Reset on close
      setEmail("");
      setRole("editor");
      setMessage("");
      setStage({ kind: "form" });
      setCopied(false);
    }
  }, [open]);

  // Esc to close
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [open, onClose]);

  if (!open) return null;

  // Only super_admin can invite other super_admins
  const availableRoles = ADMIN_ROLE_OPTIONS.filter((r) =>
    currentRole === "super_admin" ? true : r !== "super_admin",
  );

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStage({ kind: "submitting" });
    const res = await fetch("/api/admin/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), role, message: message.trim() || null }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      setStage({
        kind: "error",
        message: body?.error ?? "আমন্ত্রণ পাঠাতে সমস্যা হয়েছে",
      });
      return;
    }
    setStage({
      kind: "done",
      link: body.link,
      email: email.trim(),
      role,
    });
    router.refresh();
  }

  async function copy(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="bg-surface rounded-3xl shadow-2xl border border-border w-full max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2
            id="invite-modal-title"
            className="font-display text-xl font-bold text-ink"
          >
            নতুন সদস্য আমন্ত্রণ করুন
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="p-2 -mr-2 text-ink-muted hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {stage.kind === "done" ? (
          <div className="px-6 pb-6">
            <div className="text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-success"
                aria-hidden="true"
              />
              <p className="mt-3 text-ink">
                <span className="font-semibold">{stage.email}</span> এর জন্য
                আমন্ত্রণ তৈরি হয়েছে ({ROLE_LABELS[stage.role]})।
              </p>
              <p className="mt-1 text-sm text-ink-muted">
                নিচের লিংকটি কপি করে পাঠিয়ে দিন। আমন্ত্রণ ৭ দিনে মেয়াদোত্তীর্ণ হবে।
              </p>
            </div>

            <div className="mt-5 flex items-stretch gap-2">
              <input
                readOnly
                value={stage.link}
                className="flex-1 min-w-0 px-3 py-2 text-sm rounded-xl bg-neutral-50 border border-border font-mono"
                onFocus={(e) => e.currentTarget.select()}
              />
              <button
                type="button"
                onClick={() => copy(stage.link)}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary-light"
              >
                <Copy className="h-4 w-4" aria-hidden="true" />
                {copied ? "কপি হয়েছে" : "কপি করুন"}
              </button>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 min-h-[44px] rounded-xl bg-ink text-white font-semibold hover:bg-ink/90"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="px-6 pb-6 space-y-4">
            <div>
              <label
                htmlFor="invite-email"
                className="block text-sm font-semibold text-ink mb-2"
              >
                ইমেইল
              </label>
              <div className="relative">
                <Mail
                  className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="invite-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full min-h-[48px] pl-11 pr-4 rounded-xl bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="invite-role"
                className="block text-sm font-semibold text-ink mb-2"
              >
                ভূমিকা
              </label>
              <select
                id="invite-role"
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className="w-full min-h-[48px] px-3 rounded-xl bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
              >
                {availableRoles.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-xs text-ink-subtle">
                {ROLE_DESCRIPTIONS[role]}
              </p>
            </div>

            <div>
              <label
                htmlFor="invite-message"
                className="block text-sm font-semibold text-ink mb-2"
              >
                ব্যক্তিগত বার্তা (ঐচ্ছিক)
              </label>
              <textarea
                id="invite-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 rounded-xl bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
                placeholder="টিমে যোগ দেওয়ার আমন্ত্রণ..."
              />
            </div>

            {stage.kind === "error" ? (
              <div className="flex items-start gap-2 rounded-xl border-l-4 border-emergency bg-emergency-bg px-4 py-3 text-sm text-ink">
                <AlertTriangle
                  className="h-4 w-4 text-emergency shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div>{stage.message}</div>
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 min-h-[44px] rounded-xl border border-border text-ink-muted hover:bg-neutral-50"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={stage.kind === "submitting" || !email.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-primary text-white font-semibold hover:bg-primary-light disabled:opacity-60"
              >
                {stage.kind === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    পাঠানো হচ্ছে...
                  </>
                ) : (
                  "আমন্ত্রণ তৈরি করুন"
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
