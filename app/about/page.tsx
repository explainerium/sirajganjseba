import type { Metadata } from "next";
import Link from "next/link";
import {
  Check,
  CheckCheck,
  ClipboardList,
  FileCheck2,
  Globe,
  Mail,
  MapPin,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { SITE_NAME_BN, SITE_TAGLINE_BN } from "@/lib/constants";

export const metadata: Metadata = {
  title: "আমাদের সম্পর্কে",
  description:
    "সিরাজগঞ্জ সেবা একটি জনসেবামূলক তথ্য প্ল্যাটফর্ম। সিরাজগঞ্জবাসীর জন্য ডাক্তার, হাসপাতাল, সরকারি অফিস, ইউটিলিটি ও জরুরি সেবার তথ্য এক জায়গায়।",
  alternates: { canonical: "/about" },
  openGraph: {
    title: `আমাদের সম্পর্কে | ${SITE_NAME_BN}`,
    description:
      "সিরাজগঞ্জ সেবা একটি জনসেবামূলক তথ্য প্ল্যাটফর্ম। সিরাজগঞ্জবাসীর জন্য তৈরি।",
    url: "/about",
    type: "website",
  },
};

const WHAT_WE_DO = [
  {
    icon: ClipboardList,
    title: "তথ্য সংগ্রহ",
    desc: "পাবলিক ডিরেক্টরি ও সরকারি উৎস থেকে।",
  },
  {
    icon: CheckCheck,
    title: "যাচাই",
    desc: "ক্রস-রেফারেন্স ও কমিউনিটি রিপোর্টের মাধ্যমে।",
  },
  {
    icon: RefreshCw,
    title: "আপডেট",
    desc: "নিয়মিত আপডেট ও সংশোধন।",
  },
];

const WHAT_WE_DONT = [
  { text: "চিকিৎসা পরামর্শ দিই না", hint: "(আপনার ডাক্তারের সাথে কথা বলুন)" },
  {
    text: "অ্যাপয়েন্টমেন্ট বুকিং করি না",
    hint: "(সরাসরি ফোন করুন)",
  },
  {
    text: "জরুরি সেবা সরাসরি দিই না",
    hint: "(জরুরি সেবার জন্য ৯৯৯ কল করুন)",
  },
  {
    text: "কোন তথ্যের পরম গ্যারান্টি দিই না",
    hint: "(সবসময় যাচাই করে নিন)",
  },
  { text: "ব্যবহারকারীর ডেটা ট্র্যাক ও বিক্রি করি না", hint: "" },
];

const SOURCES = [
  "Doctorola",
  "DrListify",
  "Doctor Bangladesh",
  "Daktarbhai",
  "Google Places",
  "OpenStreetMap",
  "সিরাজগঞ্জ জেলা পোর্টাল",
  "DGHS (স্বাস্থ্য অধিদপ্তর)",
];

const TRUST_BADGES = [
  {
    icon: "🔓",
    title: "ওপেন সোর্স",
    desc: "কোড পাবলিকলি উপলব্ধ",
  },
  { icon: "🆓", title: "১০০% বিনামূল্যে", desc: "কোন হিডেন চার্জ নেই" },
  {
    icon: "🇧🇩",
    title: "বাংলাদেশি উদ্যোগ",
    desc: "সিরাজগঞ্জ থেকে তৈরি",
  },
  {
    icon: "🔒",
    title: "ট্র্যাকিং নেই",
    desc: "আপনার প্রাইভেসি সুরক্ষিত",
  },
];

export default function AboutPage() {
  return (
    <div className="pb-8">
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary-50 to-background py-16 md:py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold text-primary leading-tight">
            সিরাজগঞ্জের সেবায় আপনার পাশে
          </h1>
          <p className="mt-4 text-lg md:text-xl text-ink-muted">
            একটি জনসেবামূলক প্ল্যাটফর্ম, সিরাজগঞ্জবাসীর জন্য
          </p>
          <p className="mt-3 text-sm text-ink-subtle">{SITE_TAGLINE_BN}</p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-ink mb-5">
            আমাদের লক্ষ্য
          </h2>
          <div className="space-y-4 text-ink-muted leading-relaxed">
            <p>
              সিরাজগঞ্জ সেবা সিরাজগঞ্জ জেলার নাগরিকদের জন্য একটি বিনামূল্যের তথ্য
              প্ল্যাটফর্ম। ডাক্তার, হাসপাতাল, সরকারি অফিস এবং জরুরি সেবার তথ্য
              খুঁজতে যেন মধ্যস্বত্বভোগীর কাছে যেতে না হয় — এটাই আমাদের মূল
              লক্ষ্য।
            </p>
            <p>
              আমরা বিশ্বাস করি, প্রত্যেক নাগরিকের উচিত সরাসরি সেবা প্রদানকারীদের
              সাথে যোগাযোগ করতে পারা। তথ্যের স্বচ্ছতা ও সহজলভ্যতা একজন মানুষকে
              ক্ষমতায়িত করে।
            </p>
            <p>
              সিরাজগঞ্জ থেকে শুরু করে, ভবিষ্যতে এই উদ্যোগ বাংলাদেশের অন্যান্য
              জেলায় ছড়িয়ে দেওয়ার পরিকল্পনা আছে।
            </p>
          </div>
        </div>
      </section>

      {/* What we do */}
      <section className="py-14 px-4 bg-surface/50 border-y border-border">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-ink text-center mb-10">
            আমরা যা করি
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WHAT_WE_DO.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-surface border border-border rounded-2xl p-6 text-center"
              >
                <div className="inline-flex w-12 h-12 items-center justify-center rounded-full bg-primary-50 text-primary">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-semibold text-ink text-lg">{title}</h3>
                <p className="mt-1 text-sm text-ink-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we DON'T do */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-ink mb-5">
            আমরা যা করি না
          </h2>
          <p className="text-ink-muted mb-6">
            স্বচ্ছতার জন্য স্পষ্টভাবে বলে রাখা হলো আমাদের সীমাবদ্ধতা:
          </p>
          <ul className="space-y-3">
            {WHAT_WE_DONT.map((item) => (
              <li
                key={item.text}
                className="flex items-start gap-3 bg-surface border border-border rounded-xl px-4 py-3"
              >
                <span className="shrink-0 inline-flex w-8 h-8 items-center justify-center rounded-full bg-red-50 text-red-700">
                  <X className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="text-ink">
                  <span className="font-medium">{item.text}</span>
                  {item.hint ? (
                    <span className="text-ink-subtle"> {item.hint}</span>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Data sources */}
      <section className="py-14 px-4 bg-surface/50 border-y border-border">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-ink mb-3">
            তথ্যের উৎস
          </h2>
          <p className="text-ink-muted mb-6">
            আমরা স্বচ্ছতায় বিশ্বাস করি। প্রতিটি তালিকায় তথ্যের উৎস
            উল্লেখ করা আছে।
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {SOURCES.map((s) => (
              <div
                key={s}
                className="bg-surface border border-border rounded-xl px-4 py-3 text-sm text-ink-muted text-center"
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Report CTA */}
      <section className="py-16 px-4">
        <div className="max-w-2xl mx-auto bg-primary-50 rounded-3xl p-8 md:p-10 text-center">
          <div className="inline-flex w-14 h-14 items-center justify-center rounded-full bg-primary text-white">
            <FileCheck2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-2xl md:text-3xl font-bold text-ink">
            তথ্য ভুল দেখছেন?
          </h2>
          <p className="mt-2 text-ink-muted">
            সবার সাহায্যে আমাদের তথ্য আরও নির্ভুল হয়। আপনার একটি রিপোর্ট হাজার
            মানুষকে সাহায্য করতে পারে।
          </p>
          <Link
            href="/report"
            className="mt-6 inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold px-6 py-3 min-h-[52px] rounded-xl hover:bg-primary-light transition-all"
          >
            রিপোর্ট করুন
          </Link>
        </div>
      </section>

      {/* Trust badges */}
      <section className="py-14 px-4 bg-surface/50 border-y border-border">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-3xl font-bold text-ink text-center mb-10">
            কেন বিশ্বাস করবেন?
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {TRUST_BADGES.map((b) => (
              <div
                key={b.title}
                className="bg-surface border border-border rounded-2xl p-5 text-center"
              >
                <div className="text-4xl" aria-hidden="true">
                  {b.icon}
                </div>
                <div className="mt-3 font-semibold text-ink">{b.title}</div>
                <div className="mt-1 text-xs text-ink-muted">{b.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-14 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-display text-2xl font-bold text-ink mb-3">টিম</h2>
          <p className="text-ink-muted">
            সিরাজগঞ্জ সেবা একটি ছোট দল দ্বারা পরিচালিত। Explainerium দ্বারা
            তৈরি, সিরাজগঞ্জ জেলার নাগরিকদের জন্য।
          </p>
        </div>
      </section>

      {/* Contact */}
      <section className="py-14 px-4 bg-surface/50 border-t border-border">
        <div className="max-w-2xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-ink text-center mb-6">
            যোগাযোগ
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <a
              href="mailto:mdnajirhossain655@gmail.com"
              className="flex items-center gap-3 bg-surface border border-border rounded-xl p-4 hover:border-primary transition-colors"
            >
              <Mail className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs text-ink-subtle uppercase tracking-wide">
                  ইমেইল
                </div>
                <div className="text-sm text-ink truncate">
                  mdnajirhossain655@gmail.com
                </div>
              </div>
            </a>
            <div className="flex items-center gap-3 bg-surface border border-border rounded-xl p-4">
              <Globe className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs text-ink-subtle uppercase tracking-wide">
                  ওয়েবসাইট
                </div>
                <div className="text-sm text-ink">{SITE_NAME_BN}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-surface border border-border rounded-xl p-4">
              <MapPin className="h-5 w-5 text-primary shrink-0" aria-hidden="true" />
              <div>
                <div className="text-xs text-ink-subtle uppercase tracking-wide">
                  অবস্থান
                </div>
                <div className="text-sm text-ink">সিরাজগঞ্জ, বাংলাদেশ</div>
              </div>
            </div>
          </div>
          <p className="mt-6 text-center text-sm text-ink-muted">
            প্রশ্ন আছে? ইমেইল করুন বা{" "}
            <Link href="/report" className="text-primary hover:underline">
              রিপোর্ট ফর্ম
            </Link>{" "}
            ব্যবহার করুন।
          </p>
        </div>
      </section>
    </div>
  );
}
