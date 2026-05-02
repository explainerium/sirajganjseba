import Link from "next/link";
import { utilityServiceBn, utilityServiceIcon } from "@/lib/format";
import { toBanglaDigits } from "@/lib/format";

type TabKey = "all" | "electricity" | "water" | "gas" | "internet";

type Props = {
  current: TabKey;
  counts: Record<TabKey, number>;
  preservedParams?: Record<string, string | undefined>;
};

const TABS: Array<{ key: TabKey; label: string; icon: string }> = [
  { key: "all", label: "সব", icon: "🔍" },
  { key: "electricity", label: utilityServiceBn("electricity"), icon: utilityServiceIcon("electricity") },
  { key: "water", label: utilityServiceBn("water"), icon: utilityServiceIcon("water") },
  { key: "gas", label: utilityServiceBn("gas"), icon: utilityServiceIcon("gas") },
  { key: "internet", label: utilityServiceBn("internet"), icon: utilityServiceIcon("internet") },
];

function buildHref(tab: TabKey, preserved?: Record<string, string | undefined>) {
  const params = new URLSearchParams();
  if (tab !== "all") params.set("type", tab);
  if (preserved) {
    for (const [k, v] of Object.entries(preserved)) {
      if (k === "type") continue;
      if (v) params.set(k, v);
    }
  }
  const qs = params.toString();
  return qs ? `/utilities?${qs}` : "/utilities";
}

export function ServiceTypeTab({ current, counts, preservedParams }: Props) {
  return (
    <nav
      role="tablist"
      aria-label="সেবার ধরন"
      className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-2 mb-6 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]"
    >
      {TABS.map((t) => {
        const active = current === t.key;
        const count = counts[t.key];
        return (
          <Link
            key={t.key}
            href={buildHref(t.key, preservedParams)}
            role="tab"
            aria-selected={active}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full text-sm font-medium border transition-all ${
              active
                ? "bg-primary text-white border-primary shadow-sm"
                : "bg-surface border-border text-ink-muted hover:text-primary hover:border-primary/30"
            }`}
          >
            <span aria-hidden="true">{t.icon}</span>
            {t.label}
            <span
              className={`ml-0.5 text-xs ${active ? "text-white/80" : "text-ink-subtle"}`}
            >
              ({toBanglaDigits(count)})
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
