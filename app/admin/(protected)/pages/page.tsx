import Link from "next/link";
import { cookies } from "next/headers";
import { Pencil } from "lucide-react";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { toBanglaDigits } from "@/lib/format";

const PAGE_LABELS: Record<string, string> = {
  homepage: "হোমপেজ",
};

export const dynamic = "force-dynamic";

export default async function AdminPagesIndex() {
  await requirePermission("pages.manage");

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: rows } = await supabase
    .from("page_sections")
    .select("page_key, is_visible")
    .order("page_key", { ascending: true });

  const counts = new Map<string, { total: number; visible: number }>();
  (rows ?? []).forEach((r) => {
    const k = r.page_key as string;
    const cur = counts.get(k) ?? { total: 0, visible: 0 };
    cur.total += 1;
    if (r.is_visible) cur.visible += 1;
    counts.set(k, cur);
  });

  return (
    <div className="px-4 md:px-8 py-6">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-bold text-ink">
          পেজ ব্যবস্থাপনা
        </h1>
        <p className="mt-1 text-ink-muted text-sm">
          প্রতিটি পেজের সেকশন দৃশ্যমানতা ও ক্রম নিয়ন্ত্রণ করুন।
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Array.from(counts.entries()).map(([pageKey, c]) => (
          <article
            key={pageKey}
            className="bg-surface border border-border rounded-2xl p-5"
          >
            <h2 className="font-display text-lg font-bold text-ink">
              {PAGE_LABELS[pageKey] ?? pageKey}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              মোট সেকশন: {toBanglaDigits(c.total)} · দৃশ্যমান:{" "}
              {toBanglaDigits(c.visible)}
            </p>
            <div className="mt-4">
              <Link
                href={`/admin/pages/${encodeURIComponent(pageKey)}`}
                className="inline-flex items-center gap-1.5 text-sm bg-primary-50 text-primary hover:bg-primary-100 px-3 py-1.5 rounded-md font-medium"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                সম্পাদনা
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
