import Link from "next/link";
import { cookies } from "next/headers";
import { ExternalLink, Pencil, Plus, Search } from "lucide-react";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { toBanglaDigits } from "@/lib/format";
import { PermissionGate } from "@/components/admin/PermissionGate";
import {
  BulkSelectionProvider,
  BulkSelectAll,
  BulkRowCheckbox,
} from "@/components/admin/BulkSelection";
import { hasPermission } from "@/lib/permissions";
import type { OfficeCategory, Upazila } from "@/types/database";

type OfficeRow = {
  id: string;
  slug: string;
  name_en: string;
  name_bn: string | null;
  phone: string | null;
  status: string;
  updated_at: string;
  category: { name_bn: string; icon: string | null } | null;
  upazila: { name_bn: string } | null;
};

const PAGE_SIZE = 20;

export default async function AdminGovOfficesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    upazila?: string;
    page?: string;
  }>;
}) {
  const admin = await requirePermission("entities.view");
  const bulkPerms = {
    activate: hasPermission(admin.role, "entities.update"),
    deactivate: hasPermission(admin.role, "entities.update"),
    verify: hasPermission(admin.role, "entities.verify"),
    restore: hasPermission(admin.role, "entities.restore"),
    delete: hasPermission(admin.role, "entities.delete"),
  };
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [categoriesRes, upazilasRes] = await Promise.all([
    supabase
      .from("office_categories")
      .select("id, slug, name_bn, sort_order")
      .order("sort_order")
      .returns<Array<Pick<OfficeCategory, "id" | "slug" | "name_bn" | "sort_order">>>(),
    supabase
      .from("upazilas")
      .select("id, slug, name_bn")
      .order("id")
      .returns<Array<Pick<Upazila, "id" | "slug" | "name_bn">>>(),
  ]);

  const categoryId = sp.category
    ? categoriesRes.data?.find((c) => c.slug === sp.category)?.id ?? null
    : null;
  const upazilaId = sp.upazila
    ? upazilasRes.data?.find((u) => u.slug === sp.upazila)?.id ?? null
    : null;

  let q = supabase
    .from("government_offices")
    .select(
      `id, slug, name_en, name_bn, phone, status, updated_at,
       category:office_categories!government_offices_category_id_fkey(name_bn, icon),
       upazila:upazilas!government_offices_upazila_id_fkey(name_bn)`,
      { count: "exact" },
    );

  if (sp.q?.trim()) {
    const pattern = `%${sp.q.trim()}%`;
    q = q.or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`);
  }
  if (categoryId) q = q.eq("category_id", categoryId);
  if (upazilaId) q = q.eq("upazila_id", upazilaId);

  const {
    data: offices,
    count,
  } = await q
    .order("updated_at", { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)
    .returns<OfficeRow[]>();

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const pageIds = (offices ?? []).map((o) => o.id);

  return (
    <BulkSelectionProvider
      entityType="gov_office"
      pageIds={pageIds}
      permissions={bulkPerms}
    >
    <div className="px-4 md:px-8 py-6">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">সরকারি অফিস</h1>
          <p className="mt-1 text-ink-muted text-sm">
            মোট {toBanglaDigits(total)} টি
          </p>
        </div>
        <PermissionGate permission="entities.create">
          <Link
            href="/admin/gov-offices/new"
            className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-4 py-2.5 min-h-[44px] rounded-xl hover:bg-primary-light"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন অফিস
          </Link>
        </PermissionGate>
      </div>

      <form
        method="GET"
        action="/admin/gov-offices"
        className="bg-surface border border-border rounded-2xl p-4 mb-4 grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <div className="md:col-span-2 relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-subtle"
            aria-hidden="true"
          />
          <input
            type="search"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="নাম দিয়ে খুঁজুন..."
            className="w-full min-h-[40px] pl-9 pr-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <select
          name="category"
          defaultValue={sp.category ?? ""}
          className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">সব ক্যাটাগরি</option>
          {(categoriesRes.data ?? []).map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name_bn}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-[1fr_auto] gap-2">
          <select
            name="upazila"
            defaultValue={sp.upazila ?? ""}
            className="min-h-[40px] px-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">সব উপজেলা</option>
            {(upazilasRes.data ?? []).map((u) => (
              <option key={u.id} value={u.slug}>
                {u.name_bn}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="min-h-[40px] px-3 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-light"
          >
            প্রয়োগ
          </button>
        </div>
      </form>

      <div className="bg-surface border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-ink-subtle text-xs uppercase tracking-wide">
              <tr>
                <th className="px-3 py-3 w-10">
                  <BulkSelectAll />
                </th>
                <th className="text-left px-4 py-3">নাম</th>
                <th className="text-left px-4 py-3">ক্যাটাগরি</th>
                <th className="text-left px-4 py-3">উপজেলা</th>
                <th className="text-left px-4 py-3">ফোন</th>
                <th className="text-left px-4 py-3">স্ট্যাটাস</th>
                <th className="text-right px-4 py-3">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(offices ?? []).length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-ink-subtle"
                  >
                    কোন অফিস পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                (offices ?? []).map((o) => (
                  <tr key={o.id} className="hover:bg-neutral-50/60">
                    <td className="px-3 py-3">
                      <BulkRowCheckbox
                        id={o.id}
                        label={`${o.name_bn ?? o.name_en} নির্বাচন`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">
                        {o.name_bn ?? o.name_en}
                      </div>
                      <div className="text-xs text-ink-subtle">{o.name_en}</div>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {o.category ? (
                        <>
                          <span aria-hidden="true">{o.category.icon ?? "🏛️"}</span>{" "}
                          {o.category.name_bn}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {o.upazila?.name_bn ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">{o.phone ?? "—"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                          o.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-100 text-neutral-600"
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/gov-offices/${o.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md border border-border hover:bg-neutral-100"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          ভিউ
                        </Link>
                        <PermissionGate permission="entities.update">
                          <Link
                            href={`/admin/gov-offices/${o.id}/edit`}
                            className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-primary-50 text-primary hover:bg-primary-100"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            এডিট
                          </Link>
                        </PermissionGate>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 ? (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
          <div className="text-ink-subtle">
            পৃষ্ঠা {toBanglaDigits(page)} / {toBanglaDigits(totalPages)}
          </div>
          <div className="flex items-center gap-2">
            {page > 1 ? (
              <Link
                href={`/admin/gov-offices?${new URLSearchParams({ ...sp, page: String(page - 1) }).toString()}`}
                className="px-3 py-1.5 rounded-md border border-border hover:bg-neutral-50"
              >
                ← আগে
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link
                href={`/admin/gov-offices?${new URLSearchParams({ ...sp, page: String(page + 1) }).toString()}`}
                className="px-3 py-1.5 rounded-md border border-border hover:bg-neutral-50"
              >
                পরে →
              </Link>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
    </BulkSelectionProvider>
  );
}
