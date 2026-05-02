"use client";

export type ReportEntity =
  | "doctor"
  | "hospital"
  | "gov_office"
  | "utility"
  | "ambulance"
  | "blood_bank"
  | "emergency";

const OPTIONS: Array<{
  value: ReportEntity;
  icon: string;
  label: string;
  desc: string;
}> = [
  {
    value: "doctor",
    icon: "🩺",
    label: "ডাক্তার",
    desc: "ডাক্তারের তথ্যে ভুল আছে?",
  },
  {
    value: "hospital",
    icon: "🏥",
    label: "হাসপাতাল",
    desc: "হাসপাতাল/ক্লিনিকের তথ্যে সংশোধন?",
  },
  {
    value: "gov_office",
    icon: "🏛️",
    label: "সরকারি অফিস",
    desc: "সরকারি অফিসের তথ্য সংশোধন?",
  },
  {
    value: "utility",
    icon: "⚡",
    label: "ইউটিলিটি সেবা",
    desc: "বিদ্যুৎ, গ্যাস, ইন্টারনেট ইত্যাদি",
  },
  {
    value: "ambulance",
    icon: "🚑",
    label: "অ্যাম্বুলেন্স",
    desc: "অ্যাম্বুলেন্স সেবার তথ্যে ভুল?",
  },
  {
    value: "blood_bank",
    icon: "🩸",
    label: "রক্ত সংগ্রহ",
    desc: "ব্লাড ব্যাংক বা রক্তদাতা সংগঠনে সমস্যা?",
  },
  {
    value: "emergency",
    icon: "🚨",
    label: "জরুরি নম্বর",
    desc: "জরুরি নম্বরে সমস্যা?",
  },
];

type Props = {
  onSelect: (t: ReportEntity) => void;
};

export function ReportTypeSelector({ onSelect }: Props) {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-ink mb-2">
        কোন ধরনের সেবার বিষয়ে রিপোর্ট করছেন?
      </h2>
      <p className="text-ink-muted mb-6">
        নিচ থেকে সঠিক ধরন বেছে নিন।
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onSelect(opt.value)}
            className="group text-left bg-surface border border-border rounded-2xl p-5 transition-all hover:border-primary hover:scale-[1.02] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <div className="text-3xl" aria-hidden="true">
              {opt.icon}
            </div>
            <div className="mt-2 font-semibold text-ink">{opt.label}</div>
            <div className="mt-1 text-xs text-ink-muted leading-snug">
              {opt.desc}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
