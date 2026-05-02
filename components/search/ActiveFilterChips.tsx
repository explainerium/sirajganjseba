import Link from "next/link";
import { X } from "lucide-react";

export type ActiveFilter = {
  key: string;
  label: string;
};

type ActiveFilterChipsProps = {
  basePath: string;
  params: Record<string, string | undefined>;
  labels: ActiveFilter[];
};

function buildUrl(
  basePath: string,
  params: Record<string, string | undefined>,
  removeKey?: string,
): string {
  const entries = Object.entries(params).filter(
    ([k, v]) => k !== removeKey && v !== undefined && v !== "",
  );
  if (entries.length === 0) return basePath;
  const qs = new URLSearchParams(
    entries as [string, string][],
  ).toString();
  return `${basePath}?${qs}`;
}

export function ActiveFilterChips({
  basePath,
  params,
  labels,
}: ActiveFilterChipsProps) {
  const active = labels.filter((l) => params[l.key]);
  if (active.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">
      <span className="text-sm text-ink-subtle">সক্রিয় ফিল্টার:</span>
      {active.map((f) => (
        <Link
          key={f.key}
          href={buildUrl(basePath, params, f.key)}
          aria-label={`${f.label} ফিল্টার সরান`}
          className="inline-flex items-center gap-1 text-sm bg-primary-50 text-primary border border-primary/20 px-3 py-1 rounded-full hover:bg-primary hover:text-white hover:border-primary transition-colors"
        >
          {f.label}
          <X className="h-3 w-3" aria-hidden="true" />
        </Link>
      ))}
      <Link
        href={basePath}
        className="text-sm text-ink-subtle hover:text-ink-muted underline ml-1"
      >
        সব পরিষ্কার করুন
      </Link>
    </div>
  );
}
