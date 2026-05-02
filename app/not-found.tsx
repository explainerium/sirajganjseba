import Link from "next/link";
import { toBanglaDigits } from "@/lib/format";

const SUGGESTIONS = [
  { href: "/", labelBn: "হোম" },
  { href: "/doctors", labelBn: "ডাক্তার" },
  { href: "/hospitals", labelBn: "হাসপাতাল" },
];

export default function NotFound() {
  return (
    <section className="px-4 py-20 md:py-28">
      <div className="max-w-2xl mx-auto text-center">
        <div
          className="font-bangla text-[7rem] md:text-9xl font-bold text-primary leading-none tracking-tight"
          aria-label="404"
        >
          {toBanglaDigits(404)}
        </div>
        <h1 className="mt-4 text-2xl md:text-3xl font-semibold text-ink">
          এই পেজটি খুঁজে পাওয়া যায়নি
        </h1>
        <p className="mt-3 text-ink-muted max-w-md mx-auto">
          আপনি যে পেজটি খুঁজছেন সেটি পাওয়া যায়নি। নিচের লিংকগুলো চেষ্টা করুন।
        </p>

        <div className="mt-8 flex flex-wrap gap-3 justify-center">
          {SUGGESTIONS.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:bg-primary-light transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              {s.labelBn}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
