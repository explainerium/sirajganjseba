"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { AlertTriangle, Check, Loader2 } from "lucide-react";
import {
  ROLE_BADGE_CLASSES,
  ROLE_DESCRIPTIONS,
  ROLE_LABELS,
  type AdminRole,
} from "@/lib/permissions";
import { SignOutButton } from "@/components/admin/SignOutButton";

type Props = {
  email: string;
  full_name: string | null;
  phone: string | null;
  role: AdminRole;
  last_login: string | null;
  created_at: string;
};

export function SettingsForm({
  email,
  full_name,
  phone,
  role,
  last_login,
  created_at,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<"profile" | "security">("profile");
  const [name, setName] = useState(full_name ?? "");
  const [phoneVal, setPhoneVal] = useState(phone ?? "");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<
    | { kind: "idle" }
    | { kind: "saved" }
    | { kind: "error"; message: string }
  >({ kind: "idle" });
  const [, startTransition] = useTransition();

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/admin/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: name, phone: phoneVal }),
    });
    setBusy(false);
    if (!res.ok) {
      const b = await res.json().catch(() => ({}));
      setStatus({ kind: "error", message: b?.error ?? "সংরক্ষণ করা যায়নি" });
      return;
    }
    setStatus({ kind: "saved" });
    startTransition(() => router.refresh());
    setTimeout(() => setStatus({ kind: "idle" }), 2000);
  }

  return (
    <div className="px-4 md:px-8 py-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-ink">সেটিংস</h1>
        <p className="mt-1 text-ink-muted text-sm">{email}</p>
        <div className="mt-2 inline-flex">
          <span
            className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ring-1 ${ROLE_BADGE_CLASSES[role]}`}
          >
            {ROLE_LABELS[role]}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-border mb-5 flex gap-2">
        {[
          { key: "profile", label: "প্রোফাইল" },
          { key: "security", label: "নিরাপত্তা" },
        ].map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as "profile" | "security")}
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

      {tab === "profile" ? (
        <form
          onSubmit={save}
          className="bg-surface border border-border rounded-2xl p-5 md:p-6 space-y-4"
        >
          <div>
            <label
              htmlFor="set-name"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              পূর্ণ নাম
            </label>
            <input
              id="set-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-lg bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <div>
            <label
              htmlFor="set-phone"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              ফোন
            </label>
            <input
              id="set-phone"
              type="tel"
              value={phoneVal}
              onChange={(e) => setPhoneVal(e.target.value)}
              placeholder="+8801..."
              className="w-full min-h-[44px] px-3 rounded-lg bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink mb-1.5">
              ইমেইল
            </label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full min-h-[44px] px-3 rounded-lg bg-neutral-100 border border-border text-ink-subtle cursor-not-allowed"
            />
            <p className="mt-1 text-xs text-ink-subtle">
              ইমেইল পরিবর্তন এখন সম্ভব নয়। সাহায্যের জন্য সুপার অ্যাডমিনের সাথে যোগাযোগ করুন।
            </p>
          </div>

          {status.kind === "error" ? (
            <div className="flex items-start gap-2 rounded-xl border-l-4 border-emergency bg-emergency-bg px-3 py-2 text-sm text-ink">
              <AlertTriangle
                className="h-4 w-4 text-emergency shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>{status.message}</div>
            </div>
          ) : null}
          {status.kind === "saved" ? (
            <div className="flex items-center gap-2 rounded-xl border-l-4 border-success bg-success/10 px-3 py-2 text-sm text-ink">
              <Check className="h-4 w-4 text-success" aria-hidden="true" />
              সংরক্ষণ হয়েছে
            </div>
          ) : null}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-5 py-2.5 min-h-[44px] rounded-xl hover:bg-primary-light disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              সংরক্ষণ করুন
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-surface border border-border rounded-2xl p-5 md:p-6 space-y-4">
          <section>
            <h2 className="font-display text-lg font-bold text-ink">আপনার ভূমিকা</h2>
            <p className="text-sm text-ink-muted mt-1">
              {ROLE_DESCRIPTIONS[role]}
            </p>
          </section>
          <section>
            <h2 className="font-display text-lg font-bold text-ink">অ্যাকাউন্ট</h2>
            <dl className="mt-2 grid grid-cols-2 gap-y-1 text-sm">
              <dt className="text-ink-subtle">যোগদান</dt>
              <dd className="text-ink">
                {new Intl.DateTimeFormat("bn-BD", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                }).format(new Date(created_at))}
              </dd>
              <dt className="text-ink-subtle">সর্বশেষ লগইন</dt>
              <dd className="text-ink">
                {last_login
                  ? new Intl.DateTimeFormat("bn-BD", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(last_login))
                  : "—"}
              </dd>
            </dl>
          </section>
          <section className="pt-4 border-t border-border">
            <h2 className="font-display text-lg font-bold text-ink">সেশন</h2>
            <p className="text-sm text-ink-muted mt-1">
              এখন থেকে লগআউট করলে এই ব্রাউজারের সেশন শেষ হবে।
            </p>
            <div className="mt-3">
              <SignOutButton className="!text-ink-muted hover:!text-ink" />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
