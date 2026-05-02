"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="px-4 md:px-8 py-12">
      <div className="max-w-xl mx-auto bg-surface border border-border rounded-2xl p-6 md:p-8">
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="h-6 w-6 text-emergency shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            <h1 className="font-display text-xl font-bold text-ink">
              কিছু একটা সমস্যা হয়েছে
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              অ্যাডমিন প্যানেলে এই পৃষ্ঠাটি লোড করার সময় একটি সমস্যা হয়েছে।
            </p>
            {error.digest ? (
              <p className="mt-1 text-xs text-ink-subtle font-mono">
                digest: {error.digest}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center bg-primary text-white font-semibold px-5 py-2.5 min-h-[44px] rounded-xl hover:bg-primary-light"
          >
            আবার চেষ্টা করুন
          </button>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center border border-primary text-primary font-semibold px-5 py-2.5 min-h-[44px] rounded-xl hover:bg-primary-50"
          >
            ড্যাশবোর্ডে ফিরুন
          </Link>
        </div>
      </div>
    </div>
  );
}
