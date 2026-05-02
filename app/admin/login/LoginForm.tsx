"use client";

import { useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import Link from "next/link";
import { Loader2, Mail, CheckCircle2, AlertTriangle } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { SITE_NAME_BN } from "@/lib/constants";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "sent"; email: string }
  | { kind: "error"; message: string };

export function LoginForm() {
  const searchParams = useSearchParams();
  const unauthorized = searchParams.get("error") === "unauthorized";

  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    setStatus({ kind: "loading" });
    const supabase = createClient();
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: {
        emailRedirectTo: `${origin}/auth/callback?next=/admin`,
      },
    });
    if (error) {
      console.error("[admin/login] signInWithOtp failed:", error);
      setStatus({ kind: "error", message: error.message });
      return;
    }
    setStatus({ kind: "sent", email: trimmed });
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2" aria-hidden="true">
            🏛️
          </div>
          <div className="font-display text-2xl font-bold text-primary">
            {SITE_NAME_BN}
          </div>
        </div>

        <div className="bg-surface rounded-3xl shadow-2xl border border-border p-8 md:p-10">
          <h1 className="font-display text-2xl md:text-3xl font-bold text-ink text-center">
            অ্যাডমিন প্যানেল
          </h1>
          <p className="mt-2 text-ink-muted text-center">
            আপনার ইমেইল দিন, আমরা লগইন লিংক পাঠাব
          </p>

          {unauthorized && status.kind !== "sent" ? (
            <div className="mt-6 flex items-start gap-3 rounded-xl border-l-4 border-emergency bg-emergency-bg px-4 py-3 text-sm text-ink">
              <AlertTriangle
                className="h-5 w-5 text-emergency shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                এই অ্যাকাউন্টটির অ্যাডমিন প্যানেলে প্রবেশাধিকার নেই। সঠিক ইমেইল দিয়ে আবার চেষ্টা করুন।
              </div>
            </div>
          ) : null}

          {status.kind === "sent" ? (
            <div className="mt-6 text-center">
              <CheckCircle2
                className="mx-auto h-14 w-14 text-success"
                aria-hidden="true"
              />
              <h2 className="mt-4 font-display text-xl font-bold text-ink">
                ইমেইল পাঠানো হয়েছে!
              </h2>
              <p className="mt-2 text-ink-muted text-sm">
                <span className="font-semibold">{status.email}</span> এ একটি
                লগইন লিংক পাঠানো হয়েছে। আপনার ইনবক্স (এবং স্প্যাম ফোল্ডার) চেক করুন।
              </p>
              <button
                type="button"
                onClick={() => setStatus({ kind: "idle" })}
                className="mt-6 text-sm text-primary hover:underline"
              >
                অন্য ইমেইল দিয়ে চেষ্টা করুন
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-semibold text-ink mb-2"
                >
                  ইমেইল
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-ink-subtle pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[56px] pl-12 pr-4 rounded-xl bg-surface border border-border text-base focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                  />
                </div>
              </div>

              {status.kind === "error" ? (
                <div className="flex items-start gap-2 rounded-xl border-l-4 border-emergency bg-emergency-bg px-4 py-3 text-sm text-ink">
                  <AlertTriangle
                    className="h-4 w-4 text-emergency shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>{status.message}</div>
                </div>
              ) : null}

              <button
                type="submit"
                disabled={status.kind === "loading" || !email.trim()}
                className="w-full inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold text-base px-6 py-3 min-h-[56px] rounded-xl hover:bg-primary-light transition-all disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                {status.kind === "loading" ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    পাঠানো হচ্ছে...
                  </>
                ) : (
                  "ম্যাজিক লিংক পাঠান"
                )}
              </button>
            </form>
          )}
        </div>

        <p className="mt-6 text-center text-sm text-ink-subtle">
          লগইন করতে পারছেন না?{" "}
          <Link href="/contact" className="text-primary hover:underline">
            আমাদের সাথে যোগাযোগ করুন
          </Link>
        </p>
      </div>
    </div>
  );
}
