"use client";

import { type FormEvent, useState } from "react";
import { AlertTriangle, Loader2, Lock } from "lucide-react";
import type { ReportEntity } from "@/components/report/ReportTypeSelector";

type IssueKey =
  | "wrong_phone"
  | "wrong_address"
  | "doctor_moved"
  | "closed_permanently"
  | "wrong_hours"
  | "wrong_fee"
  | "other";

const ISSUES: Array<{
  value: IssueKey;
  icon: string;
  label: string;
  appliesTo?: ReportEntity[];
  placeholder?: string;
}> = [
  {
    value: "wrong_phone",
    icon: "📞",
    label: "ভুল ফোন নম্বর",
    placeholder: "সঠিক নম্বর জানলে লিখুন",
  },
  {
    value: "wrong_address",
    icon: "📍",
    label: "ভুল ঠিকানা",
    placeholder: "সঠিক ঠিকানা জানলে লিখুন",
  },
  {
    value: "doctor_moved",
    icon: "➡️",
    label: "ডাক্তার স্থান পরিবর্তন করেছেন",
    appliesTo: ["doctor"],
    placeholder: "নতুন চেম্বারের ঠিকানা জানলে লিখুন",
  },
  {
    value: "closed_permanently",
    icon: "🚫",
    label: "স্থায়ীভাবে বন্ধ",
    placeholder: "বন্ধ হওয়ার তথ্য জানলে লিখুন",
  },
  {
    value: "wrong_hours",
    icon: "🕐",
    label: "ভুল সময়সূচি",
    placeholder: "সঠিক সময়সূচি জানলে লিখুন",
  },
  {
    value: "wrong_fee",
    icon: "💰",
    label: "ভুল ফি",
    appliesTo: ["doctor"],
    placeholder: "সঠিক ফি জানলে লিখুন",
  },
  { value: "other", icon: "❓", label: "অন্যান্য", placeholder: "বিস্তারিত লিখুন" },
];

type Props = {
  entityType: ReportEntity;
  entityId: string;
  entityName: string;
  entitySub?: string | null;
  onChange?: () => void;
  onSubmitted: (id: string) => void;
};

const MAX_DESC = 200;

export function IssueForm({
  entityType,
  entityId,
  entityName,
  entitySub,
  onChange,
  onSubmitted,
}: Props) {
  const available = ISSUES.filter(
    (i) => !i.appliesTo || i.appliesTo.includes(entityType),
  );

  const [issue, setIssue] = useState<IssueKey | null>(null);
  const [correctInfo, setCorrectInfo] = useState("");
  const [description, setDescription] = useState("");
  const [showContact, setShowContact] = useState(false);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = available.find((i) => i.value === issue) ?? null;

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!issue) return;
    setBusy(true);
    setError(null);

    // Client-side rate-limit: 3 per hour per browser
    try {
      const key = "seba-report-times";
      const now = Date.now();
      const saved = JSON.parse(
        localStorage.getItem(key) ?? "[]",
      ) as number[];
      const pruned = saved.filter((t) => now - t < 60 * 60 * 1000);
      if (pruned.length >= 3) {
        setError("এক ঘণ্টায় সর্বোচ্চ ৩টি রিপোর্ট পাঠানো যাবে। একটু অপেক্ষা করুন।");
        setBusy(false);
        return;
      }
      pruned.push(now);
      localStorage.setItem(key, JSON.stringify(pruned));
    } catch {
      /* localStorage unavailable — skip client limit */
    }

    const res = await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entity_type: entityType,
        entity_id: entityId,
        issue_type: issue,
        correct_info: correctInfo,
        description,
        reporter_phone: phone,
        reporter_name: name,
        website, // honeypot
      }),
    });
    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(body?.error ?? "রিপোর্ট পাঠানো যায়নি");
      return;
    }
    onSubmitted(body.id ?? "");
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {/* Selected entity card */}
      <div className="bg-surface border border-border rounded-2xl p-4 md:p-5 flex items-start gap-3">
        <div className="shrink-0 w-10 h-10 rounded-full bg-primary-50 text-primary flex items-center justify-center text-lg">
          {entityType === "doctor"
            ? "🩺"
            : entityType === "hospital"
              ? "🏥"
              : entityType === "gov_office"
                ? "🏛️"
                : entityType === "utility"
                  ? "⚡"
                  : entityType === "ambulance"
                    ? "🚑"
                    : entityType === "blood_bank"
                      ? "🩸"
                      : "🚨"}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-xs text-ink-subtle inline-flex items-center gap-1">
            <Lock className="h-3 w-3" aria-hidden="true" />
            নির্বাচিত
          </div>
          <div className="font-semibold text-ink truncate">{entityName}</div>
          {entitySub ? (
            <div className="text-xs text-ink-muted truncate">{entitySub}</div>
          ) : null}
        </div>
        {onChange ? (
          <button
            type="button"
            onClick={onChange}
            className="shrink-0 text-sm text-primary hover:underline"
          >
            পরিবর্তন
          </button>
        ) : null}
      </div>

      {/* Issue type radio cards */}
      <fieldset>
        <legend className="text-sm font-semibold text-ink mb-2">
          কী সমস্যা?
        </legend>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {available.map((i) => (
            <label key={i.value} className="cursor-pointer">
              <input
                type="radio"
                name="issue"
                value={i.value}
                checked={issue === i.value}
                onChange={() => setIssue(i.value)}
                className="peer sr-only"
                required
              />
              <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 peer-checked:border-primary peer-checked:bg-primary-50 peer-focus-visible:ring-2 peer-focus-visible:ring-primary transition-colors">
                <span className="text-xl" aria-hidden="true">
                  {i.icon}
                </span>
                <span className="text-sm font-medium text-ink">{i.label}</span>
              </div>
            </label>
          ))}
        </div>
      </fieldset>

      {issue ? (
        <>
          <div>
            <label
              htmlFor="correct-info"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              সঠিক তথ্য কী হবে?{" "}
              <span className="text-xs font-normal text-ink-subtle">(ঐচ্ছিক)</span>
            </label>
            <textarea
              id="correct-info"
              value={correctInfo}
              onChange={(e) => setCorrectInfo(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder={selected?.placeholder ?? "সঠিক তথ্য"}
              className="w-full px-3 py-2 rounded-xl bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-y"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              অতিরিক্ত তথ্য{" "}
              <span className="text-xs font-normal text-ink-subtle">(ঐচ্ছিক)</span>
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => {
                if (e.target.value.length <= MAX_DESC) {
                  setDescription(e.target.value);
                }
              }}
              rows={3}
              aria-describedby="description-help"
              placeholder="আপনি এই তথ্য কবে, কিভাবে জানলেন?"
              className="w-full px-3 py-2 rounded-xl bg-surface border border-border focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary resize-y"
            />
            <div
              id="description-help"
              className="mt-1 flex justify-between text-xs text-ink-subtle"
            >
              <span>সংক্ষেপে লিখুন</span>
              <span>
                {description.length} / {MAX_DESC}
              </span>
            </div>
          </div>

          {/* Collapsible contact */}
          <div className="bg-surface border border-border rounded-2xl">
            <button
              type="button"
              onClick={() => setShowContact((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 text-left"
              aria-expanded={showContact}
            >
              <span className="text-sm font-semibold text-ink">
                আপনার যোগাযোগ{" "}
                <span className="text-xs font-normal text-ink-subtle">
                  (ঐচ্ছিক)
                </span>
              </span>
              <span
                aria-hidden="true"
                className="text-ink-subtle transition-transform"
                style={{ transform: showContact ? "rotate(180deg)" : "none" }}
              >
                ⌄
              </span>
            </button>
            {showContact ? (
              <div className="px-4 pb-4 space-y-3">
                <p className="text-xs text-ink-muted">
                  আমরা আপনাকে যোগাযোগ করতে পারি যদি আরো তথ্য প্রয়োজন হয়।
                </p>
                <div>
                  <label
                    htmlFor="rpt-name"
                    className="block text-sm font-medium text-ink mb-1"
                  >
                    নাম
                  </label>
                  <input
                    id="rpt-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label
                    htmlFor="rpt-phone"
                    className="block text-sm font-medium text-ink mb-1"
                  >
                    ফোন নম্বর
                  </label>
                  <input
                    id="rpt-phone"
                    type="tel"
                    inputMode="tel"
                    pattern="(\+?88)?0?1[0-9]{9}"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+8801..."
                    className="w-full min-h-[44px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <p className="flex items-center gap-1.5 text-xs text-ink-subtle">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  আপনার তথ্য কখনই পাবলিকলি দেখানো হবে না।
                </p>
              </div>
            ) : null}
          </div>

          {/* Honeypot - hidden from real users, visible to bots */}
          <div className="sr-only" aria-hidden="true">
            <label>
              Website (leave empty)
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </label>
          </div>

          {error ? (
            <div className="flex items-start gap-2 rounded-xl border-l-4 border-emergency bg-emergency-bg px-4 py-3 text-sm text-ink">
              <AlertTriangle
                className="h-4 w-4 text-emergency shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>{error}</div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={busy || !issue}
            className="w-full inline-flex items-center justify-center gap-2 bg-primary text-white font-semibold text-base px-6 py-3 min-h-[56px] rounded-xl hover:bg-primary-light transition-all disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            {busy ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                রিপোর্ট পাঠানো হচ্ছে...
              </>
            ) : (
              "রিপোর্ট পাঠান"
            )}
          </button>
        </>
      ) : null}
    </form>
  );
}
