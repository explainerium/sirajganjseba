"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

type Props = {
  onNew: () => void;
};

export function ReportSuccess({ onNew }: Props) {
  return (
    <div className="bg-surface border border-border rounded-3xl p-8 md:p-10 text-center">
      <CheckCircle2
        className="mx-auto h-16 w-16 text-success anim-fade-up"
        aria-hidden="true"
      />
      <h2 className="mt-4 font-display text-2xl md:text-3xl font-bold text-ink">
        ধন্যবাদ আপনাকে!
      </h2>
      <p className="mt-3 text-ink-muted max-w-md mx-auto">
        আপনার রিপোর্ট সফলভাবে গ্রহণ করা হয়েছে। আমাদের টিম যাচাই করে দ্রুত সংশোধন করবে।
      </p>
      <p className="mt-2 text-sm text-ink-subtle max-w-md mx-auto">
        প্রতিটি রিপোর্ট আমাদের সাইটকে আরও বিশ্বস্ত করে তোলে।
      </p>
      <div className="mt-7 flex flex-wrap gap-3 justify-center">
        <button
          type="button"
          onClick={onNew}
          className="inline-flex items-center justify-center bg-primary text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-light"
        >
          আরেকটি রিপোর্ট করুন
        </button>
        <Link
          href="/"
          className="inline-flex items-center justify-center border border-primary text-primary font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-50"
        >
          হোম পেজে যান
        </Link>
      </div>
    </div>
  );
}
