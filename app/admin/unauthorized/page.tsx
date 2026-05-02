import Link from "next/link";
import { ShieldOff } from "lucide-react";
import { getAdminUser } from "@/lib/admin-auth";
import { ROLE_LABELS } from "@/lib/permissions";

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ needed?: string }>;
}) {
  const sp = await searchParams;
  const admin = await getAdminUser();

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-background flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-surface rounded-3xl shadow-2xl border border-border p-8 md:p-10 text-center">
        <ShieldOff
          className="mx-auto h-14 w-14 text-emergency"
          aria-hidden="true"
        />
        <h1 className="mt-4 font-display text-2xl md:text-3xl font-bold text-ink">
          আপনার এই পৃষ্ঠায় প্রবেশাধিকার নেই
        </h1>
        {admin ? (
          <p className="mt-3 text-sm text-ink-muted">
            আপনার বর্তমান ভূমিকা:{" "}
            <span className="font-semibold text-ink">
              {ROLE_LABELS[admin.role]}
            </span>
          </p>
        ) : null}
        {sp.needed ? (
          <p className="mt-1 text-xs text-ink-subtle">
            প্রয়োজনীয় অনুমতি:{" "}
            <code className="font-mono">{sp.needed}</code>
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          <Link
            href="/admin"
            className="inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-light transition-all"
          >
            ড্যাশবোর্ডে ফিরুন
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 border border-primary text-primary font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-50 transition-all"
          >
            পাবলিক সাইট দেখুন
          </Link>
        </div>
      </div>
    </div>
  );
}
