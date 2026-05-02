"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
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
    <section className="px-4 py-20 md:py-28">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">
          কিছু একটা সমস্যা হয়েছে
        </h1>
        <p className="mt-3 text-ink-muted">
          দুঃখিত, পেজটি লোড করার সময় একটি সমস্যা হয়েছে।
        </p>

        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-light transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            আবার চেষ্টা করুন
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 border border-primary text-primary font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            হোমে ফিরুন
          </Link>
        </div>
      </div>
    </section>
  );
}
