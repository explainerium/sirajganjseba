import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { AlertTriangle, HelpCircle, LogOut } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { getAdminUser } from "@/lib/admin-auth";
import { SITE_NAME_BN } from "@/lib/constants";
import { LoginForm } from "./LoginForm";
import { SignOutButton } from "@/components/admin/SignOutButton";

export default async function AdminLoginPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const admin = await getAdminUser();
    if (admin) {
      // Already logged in and active admin — straight to dashboard.
      redirect("/admin");
    }
    // Signed in but not an admin (or inactive): show a clear message.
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
            <div className="flex items-start gap-3 rounded-xl border-l-4 border-emergency bg-emergency-bg px-4 py-3 text-sm text-ink">
              <AlertTriangle
                className="h-5 w-5 text-emergency shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                আপনি <strong>{user.email}</strong> দিয়ে লগইন করেছেন, কিন্তু এই
                ইমেইলটি অ্যাডমিন টিমে অন্তর্ভুক্ত নয়।
              </div>
            </div>

            <p className="mt-5 text-sm text-ink-muted">
              অ্যাক্সেস পেতে একজন সুপার অ্যাডমিনকে আপনাকে আমন্ত্রণ করতে বলুন। বা
              যদি আপনার ভিন্ন ইমেইল থাকে, লগআউট করে সঠিক ইমেইল দিয়ে পুনরায় চেষ্টা
              করুন।
            </p>

            <div className="mt-6 space-y-2.5">
              <div className="inline-block w-full">
                <SignOutButton className="!text-white !bg-primary hover:!bg-primary-light !w-full !justify-center !px-5 !py-3 !min-h-[48px] !rounded-xl !font-semibold" />
              </div>
              <div className="flex gap-2">
                <Link
                  href="/"
                  className="flex-1 inline-flex items-center justify-center gap-2 border border-border text-ink-muted font-medium px-4 py-3 min-h-[48px] rounded-xl hover:bg-neutral-50"
                >
                  পাবলিক সাইটে যান
                </Link>
                <Link
                  href="/contact"
                  className="flex-1 inline-flex items-center justify-center gap-2 border border-border text-ink-muted font-medium px-4 py-3 min-h-[48px] rounded-xl hover:bg-neutral-50"
                >
                  যোগাযোগ
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Not signed in — show the magic-link form.
  return (
    <>
      <LoginForm />
      <div className="max-w-md mx-auto px-4 -mt-4 pb-10">
        <details className="bg-white/70 border border-border rounded-xl p-4 text-sm text-ink-muted">
          <summary className="cursor-pointer font-medium text-primary inline-flex items-center gap-1.5">
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            প্রথমবার লগইন করছেন?
          </summary>
          <ul className="mt-3 space-y-1.5 list-disc pl-5 text-xs leading-relaxed">
            <li>ইমেইল দিন → আমরা একটি ম্যাজিক লিংক পাঠাব।</li>
            <li>ইমেইলে থাকা লিংকে ক্লিক করুন — আপনি স্বয়ংক্রিয় ভাবে লগইন হয়ে যাবেন।</li>
            <li>সেশন ৩০ দিন পর্যন্ত সক্রিয় থাকে — প্রতিদিন লগইন করার দরকার নেই।</li>
            <li>
              একই ইমেইল দিয়ে মোবাইল ও ল্যাপটপ থেকেও লগইন করতে পারবেন।
            </li>
            <li>
              ভুলে গেলে আবার ইমেইল দিন — নতুন লিংক পাবেন, পুরাতন পাসওয়ার্ডের ঝামেলা
              নেই।
            </li>
          </ul>
        </details>
      </div>
    </>
  );
}
