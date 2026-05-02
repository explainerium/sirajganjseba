import Link from "next/link";
import { Search } from "lucide-react";
import type { OfficeCategory } from "@/types/database";

type GovCategoryBarProps = {
  categories: Pick<OfficeCategory, "slug" | "name_bn" | "icon">[];
  activeCategory?: string;
  q?: string;
};

function buildHref(category: string | null, q: string | undefined) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  if (q) params.set("q", q);
  const qs = params.toString();
  return qs ? `/gov-offices?${qs}` : "/gov-offices";
}

export function GovCategoryBar({
  categories,
  activeCategory,
  q,
}: GovCategoryBarProps) {
  return (
    <div className="mb-8 space-y-4">
      {/* Search */}
      <form
        role="search"
        method="GET"
        action="/gov-offices"
        className="relative max-w-xl"
      >
        {activeCategory ? (
          <input type="hidden" name="category" value={activeCategory} />
        ) : null}
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle pointer-events-none"
          aria-hidden="true"
        />
        <label htmlFor="gov-search" className="sr-only">
          অফিস খুঁজুন
        </label>
        <input
          id="gov-search"
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="অফিসের নাম খুঁজুন..."
          className="w-full min-h-[48px] pl-11 pr-24 rounded-xl bg-surface border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-all"
        />
        <button
          type="submit"
          className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-primary text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary-light transition-colors"
        >
          খুঁজুন
        </button>
      </form>

      {/* Category chips */}
      <div className="flex flex-wrap gap-2">
        <Link
          href={buildHref(null, q)}
          aria-current={!activeCategory ? "page" : undefined}
          className={`px-3 py-2 min-h-[40px] rounded-full border text-sm transition-colors flex items-center ${
            !activeCategory
              ? "bg-primary text-white border-primary"
              : "bg-surface border-border text-ink-muted hover:text-primary hover:border-primary"
          }`}
        >
          সব ক্যাটাগরি
        </Link>
        {categories.map((c) => {
          const active = activeCategory === c.slug;
          return (
            <Link
              key={c.slug}
              href={buildHref(c.slug, q)}
              aria-current={active ? "page" : undefined}
              className={`px-3 py-2 min-h-[40px] rounded-full border text-sm transition-colors flex items-center gap-1 ${
                active
                  ? "bg-primary text-white border-primary"
                  : "bg-surface border-border text-ink-muted hover:text-primary hover:border-primary"
              }`}
            >
              <span aria-hidden="true">{c.icon ?? "🏛️"}</span>
              {c.name_bn}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
