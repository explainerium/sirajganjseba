"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  LogOut,
  Mail,
} from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { ROLE_LABELS, type AdminRole, isAdminRole } from "@/lib/permissions";
import { SITE_NAME_BN } from "@/lib/constants";

type Preview = {
  email: string;
  role: AdminRole;
  expires_at: string;
} | null;

type AuthState =
  | { kind: "loading" }
  | { kind: "signed_out" }
  | { kind: "signed_in"; email: string }
  | { kind: "wrong_email"; email: string };

export default function AcceptInvitePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [preview, setPreview] = useState<Preview | null | "invalid">(null);
  const [authState, setAuthState] = useState<AuthState>({ kind: "loading" });
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);

  // Load invitation preview + auth state
  useEffect(() => {
    if (!token) {
      setPreview("invalid");
      return;
    }
    const supabase = createClient();
    Promise.all([
      supabase.rpc("get_invitation_preview", { p_token: token }),
      supabase.auth.getUser(),
    ]).then(([rpc, authRes]) => {
      if (rpc.error || !rpc.data || rpc.data.length === 0) {
        setPreview("invalid");
      } else {
        const row = rpc.data[0] as {
          email: string;
          role: string;
          expires_at: string;
        };
        if (!isAdminRole(row.role)) {
          setPreview("invalid");
        } else {
          setPreview({
            email: row.email,
            role: row.role,
            expires_at: row.expires_at,
          });
        }
      }
      const user = authRes.data.user;
      if (!user) {
        setAuthState({ kind: "signed_out" });
      } else if (
        rpc.data &&
        rpc.data[0] &&
        user.email?.toLowerCase() !== rpc.data[0].email.toLowerCase()
      ) {
        setAuthState({ kind: "wrong_email", email: user.email ?? "" });
      } else {
        setAuthState({ kind: "signed_in", email: user.email ?? "" });
      }
    });
  }, [token]);

  async function sendMagicLink(e: FormEvent) {
    e.preventDefault();
    if (!preview || preview === "invalid") return;
    setSubmitting(true);
    setErrorMessage(null);
    const supabase = createClient();
    const origin = window.location.origin;
    const { error } = await supabase.auth.signInWithOtp({
      email: preview.email,
      options: {
        emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(
          `/admin/accept-invite?token=${token}`,
        )}`,
      },
    });
    setSubmitting(false);
    if (error) {
      setErrorMessage(error.message);
      return;
    }
    setMagicLinkSent(true);
  }

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
    setAuthState({ kind: "signed_out" });
  }

  async function accept() {
    if (!preview || preview === "invalid") return;
    setSubmitting(true);
    setErrorMessage(null);
    const res = await fetch("/api/admin/accept-invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        full_name: fullName || null,
        phone: phone || null,
      }),
    });
    const body = await res.json().catch(() => ({}));
    setSubmitting(false);
    if (!res.ok) {
      setErrorMessage(body?.error ?? "আমন্ত্রণ গ্রহণ করা যায়নি");
      return;
    }
    setAccepted(true);
    setTimeout(() => {
      router.push("/admin");
      router.refresh();
    }, 1200);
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
          {preview === null ? (
            <div className="py-10 flex items-center justify-center">
              <Loader2
                className="h-6 w-6 text-ink-subtle animate-spin"
                aria-hidden="true"
              />
            </div>
          ) : preview === "invalid" ? (
            <div className="text-center">
              <AlertTriangle
                className="mx-auto h-12 w-12 text-emergency"
                aria-hidden="true"
              />
              <h1 className="mt-3 font-display text-xl font-bold text-ink">
                আমন্ত্রণ লিংক অবৈধ
              </h1>
              <p className="mt-2 text-sm text-ink-muted">
                এই লিংকটি পাওয়া যায়নি, মেয়াদোত্তীর্ণ হয়েছে, বা ইতিমধ্যে ব্যবহৃত হয়েছে।
              </p>
              <Link
                href="/"
                className="mt-6 inline-flex items-center justify-center bg-primary text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-light"
              >
                হোমে ফিরুন
              </Link>
            </div>
          ) : accepted ? (
            <div className="text-center">
              <CheckCircle2
                className="mx-auto h-14 w-14 text-success"
                aria-hidden="true"
              />
              <h1 className="mt-3 font-display text-xl font-bold text-ink">
                স্বাগতম! অ্যাডমিন প্যানেলে যাচ্ছি...
              </h1>
            </div>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold text-ink text-center">
                আপনাকে আমন্ত্রণ জানানো হয়েছে
              </h1>
              <p className="mt-2 text-ink-muted text-sm text-center">
                ভূমিকা:{" "}
                <span className="font-semibold text-ink">
                  {ROLE_LABELS[preview.role]}
                </span>
                <br />
                ইমেইল:{" "}
                <span className="font-semibold text-ink">{preview.email}</span>
              </p>

              {authState.kind === "loading" ? (
                <div className="mt-6 flex items-center justify-center">
                  <Loader2
                    className="h-5 w-5 text-ink-subtle animate-spin"
                    aria-hidden="true"
                  />
                </div>
              ) : authState.kind === "wrong_email" ? (
                <div className="mt-6 space-y-4">
                  <div className="flex items-start gap-2 rounded-xl border-l-4 border-emergency bg-emergency-bg px-4 py-3 text-sm text-ink">
                    <AlertTriangle
                      className="h-4 w-4 text-emergency shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      আপনি <strong>{authState.email}</strong> হিসেবে লগইন আছেন।
                      এই আমন্ত্রণ <strong>{preview.email}</strong> এর জন্য। অন্য
                      ইমেইল দিয়ে লগইন করুন।
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={signOut}
                    className="w-full inline-flex items-center justify-center gap-2 border border-border text-ink-muted font-medium px-4 py-3 min-h-[48px] rounded-xl hover:bg-neutral-50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    লগআউট করুন
                  </button>
                </div>
              ) : authState.kind === "signed_out" ? (
                magicLinkSent ? (
                  <div className="mt-6 text-center">
                    <CheckCircle2
                      className="mx-auto h-12 w-12 text-success"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-ink">
                      <strong>{preview.email}</strong> এ ম্যাজিক লিংক পাঠানো হয়েছে।
                    </p>
                    <p className="mt-1 text-sm text-ink-muted">
                      লিংকটিতে ক্লিক করে এই পৃষ্ঠায় ফিরে আসুন।
                    </p>
                  </div>
                ) : (
                  <form onSubmit={sendMagicLink} className="mt-6 space-y-4">
                    <p className="text-sm text-ink-muted">
                      আমন্ত্রণ গ্রহণ করতে হলে আগে লগইন করুন। আমরা{" "}
                      <strong>{preview.email}</strong> এ একটি লগইন লিংক পাঠাব।
                    </p>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-5 py-3 min-h-[52px] rounded-xl hover:bg-primary-light disabled:opacity-60"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      ) : (
                        <Mail className="h-4 w-4" aria-hidden="true" />
                      )}
                      ম্যাজিক লিংক পাঠান
                    </button>
                    {errorMessage ? (
                      <div className="flex items-start gap-2 rounded-xl border-l-4 border-emergency bg-emergency-bg px-3 py-2 text-sm text-ink">
                        <AlertTriangle
                          className="h-4 w-4 text-emergency shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div>{errorMessage}</div>
                      </div>
                    ) : null}
                  </form>
                )
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    accept();
                  }}
                  className="mt-6 space-y-4"
                >
                  <p className="text-sm text-ink-muted">
                    আপনি <strong>{authState.email}</strong> হিসেবে লগইন আছেন।
                  </p>
                  <div>
                    <label
                      htmlFor="accept-name"
                      className="block text-sm font-semibold text-ink mb-1.5"
                    >
                      পূর্ণ নাম
                    </label>
                    <input
                      id="accept-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="আপনার পূর্ণ নাম"
                      className="w-full min-h-[48px] px-4 rounded-xl bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="accept-phone"
                      className="block text-sm font-semibold text-ink mb-1.5"
                    >
                      ফোন (ঐচ্ছিক)
                    </label>
                    <input
                      id="accept-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+8801..."
                      className="w-full min-h-[48px] px-4 rounded-xl bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  {errorMessage ? (
                    <div className="flex items-start gap-2 rounded-xl border-l-4 border-emergency bg-emergency-bg px-3 py-2 text-sm text-ink">
                      <AlertTriangle
                        className="h-4 w-4 text-emergency shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>{errorMessage}</div>
                    </div>
                  ) : null}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-5 py-3 min-h-[52px] rounded-xl hover:bg-primary-light disabled:opacity-60"
                  >
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : null}
                    আমন্ত্রণ গ্রহণ করুন
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
