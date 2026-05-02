import Link from "next/link";
import { cookies } from "next/headers";
import { Pencil } from "lucide-react";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { toBanglaDigits } from "@/lib/format";

type MenuRow = {
  id: number;
  menu_key: string;
  name_bn: string;
  name_en: string | null;
  location: string;
  is_active: boolean;
  item_count: number;
};

const LOCATION_LABEL: Record<string, string> = {
  header: "হেডার",
  footer: "ফুটার",
  mobile_bottom: "মোবাইল বটম",
  sidebar: "সাইডবার",
};

export const dynamic = "force-dynamic";

export default async function AdminNavigationPage() {
  await requirePermission("navigation.manage");

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: menus } = await supabase
    .from("navigation_menus")
    .select("id, menu_key, name_bn, name_en, location, is_active")
    .order("location", { ascending: true })
    .order("id", { ascending: true });

  const counts = new Map<number, number>();
  if (menus && menus.length > 0) {
    const ids = menus.map((m) => m.id as number);
    const { data: items } = await supabase
      .from("navigation_items")
      .select("menu_id")
      .in("menu_id", ids);
    (items ?? []).forEach((it) => {
      const k = it.menu_id as number;
      counts.set(k, (counts.get(k) ?? 0) + 1);
    });
  }

  const rows: MenuRow[] = (menus ?? []).map((m) => ({
    id: m.id as number,
    menu_key: m.menu_key as string,
    name_bn: m.name_bn as string,
    name_en: (m.name_en as string | null) ?? null,
    location: m.location as string,
    is_active: Boolean(m.is_active),
    item_count: counts.get(m.id as number) ?? 0,
  }));

  return (
    <div className="px-4 md:px-8 py-6">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-bold text-ink">
          মেনু ব্যবস্থাপনা
        </h1>
        <p className="mt-1 text-ink-muted text-sm">
          হেডার, ফুটার ও মোবাইল মেনুর আইটেম পরিচালনা করুন।
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rows.map((m) => (
          <article
            key={m.id}
            className="bg-surface border border-border rounded-2xl p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-ink">
                  {m.name_bn}
                </h2>
                {m.name_en ? (
                  <p className="text-xs text-ink-subtle">{m.name_en}</p>
                ) : null}
              </div>
              <span
                className={`shrink-0 text-[10px] uppercase tracking-wide font-semibold px-2 py-0.5 rounded-full ring-1 ${
                  m.is_active
                    ? "bg-emerald-50 text-emerald-700 ring-emerald-100"
                    : "bg-neutral-100 text-neutral-600 ring-neutral-200"
                }`}
              >
                {m.is_active ? "সক্রিয়" : "নিষ্ক্রিয়"}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3 text-sm text-ink-muted">
              <span>
                অবস্থান:{" "}
                <span className="text-ink font-medium">
                  {LOCATION_LABEL[m.location] ?? m.location}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                আইটেম:{" "}
                <span className="text-ink font-medium">
                  {toBanglaDigits(m.item_count)}
                </span>
              </span>
            </div>
            <div className="mt-4">
              <Link
                href={`/admin/navigation/${m.id}`}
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
