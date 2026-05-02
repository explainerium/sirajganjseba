import Link from "next/link";
import { cookies } from "next/headers";
import { ExternalLink, Pencil, Plus, Search } from "lucide-react";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import {
  toBanglaDigits,
  utilityProviderBn,
  utilityServiceBn,
  utilityServiceIcon,
  UTILITY_PROVIDER_TYPES,
  UTILITY_SERVICE_TYPES,
} from "@/lib/format";
import { PermissionGate } from "@/components/admin/PermissionGate";
import {
  BulkSelectionProvider,
  BulkSelectAll,
  BulkRowCheckbox,
} from "@/components/admin/BulkSelection";
import { hasPermission } from "@/lib/permissions";
import type { Upazila } from "@/types/database";

type UtilityRow = {
  id: string;
  slug: string;
  name_en: string;
  name_bn: string | null;
  service_type: string;
  provider_type: string | null;
  hotline: string | null;
  phone: string | null;
  is_verified: boolean;
  status: string;
  updated_at: string;
  upazila: { name_bn: string } | null;
};

const PAGE_SIZE = 20;

function fmtDate(iso: string): string {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export default async function AdminUtilitiesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    service?: string;
    provider?: string;
    upazila?: string;
    verified?: string;
    status?: string;
    page?: string;
  }>;
}) {
  const admin = await requirePermission("entities.view");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;
  const bulkPerms = {
    activate: hasPermission(admin.role, "entities.update"),
    deactivate: hasPermission(admin.role, "entities.update"),
    verify: hasPermission(admin.role, "entities.verify"),
    restore: hasPermission(admin.role, "entities.restore"),
    delete: hasPermission(admin.role, "entities.delete"),
  };

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: upazilas } = await supabase
    .from("upazilas")
    .select("id, slug, name_bn")
    .order("id")
    .returns<Array<Pick<Upazila, "id" | "slug" | "name_bn">>>();

  const upazilaId = sp.upazila
    ? upazilas?.find((u) => u.slug === sp.upazila)?.id ?? null
    : null;

  let q = supabase
    .from("utility_services")
    .select(
      `id, slug, name_en, name_bn, service_type, provider_type, hotline, phone, is_verified, status, updated_at,
       upazila:upazilas!utility_services_upazila_id_fkey(name_bn)`,
      { count: "exact" },
    );

  if (sp.q?.trim()) {
    const pattern = `%${sp.q.trim()}%`;
    q = q.or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`);
  }
  if (sp.service) q = q.eq("service_type", sp.service);
  if (sp.provider) q = q.eq("provider_type", sp.provider);
  if (upazilaId) q = q.eq("upazila_id", upazilaId);
  if (sp.verified === "yes") q = q.eq("is_verified", true);
  if (sp.verified === "no") q = q.eq("is_verified", false);
  if (sp.status) q = q.eq("status", sp.status);

  const { data: utilities, count } = await q
    .order("updated_at", { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)
    .returns<UtilityRow[]>();

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const pageIds = (utilities ?? []).map((u) => u.id);

  return (
    <BulkSelectionProvider
      entityType="utility"
      pageIds={pageIds}
      permissions={bulkPerms}
    >
    <div className="px-4 md:px-8 py-6">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">
            ইউটিলিটি সেবা
          </h1>
          <p className="mt-1 text-ink-muted text-sm">
            মোট {toBanglaDigits(total)} টি · পৃষ্ঠা {toBanglaDigits(page)} /{" "}
            {toBanglaDigits(totalPages)}
          </p>
        </div>
        <PermissionGate permission="entities.create">
          <Link
            href="/admin/utilities/new"
            className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-4 py-2.5 min-h-[44px] rounded-xl hover:bg-primary-light"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন ইউটিলিটি যোগ করুন
          </Link>
        </PermissionGate>
      </div>

      <form
        method="GET"
        action="/admin/utilities"
        className="bg-surface border border-border rounded-2xl p-4 mb-4 grid grid-cols-1 md:grid-cols-6 gap-3"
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
          name="service"
          defaultValue={sp.service ?? ""}
          className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">সব ধরন</option>
          {UTILITY_SERVICE_TYPES.map((t) => (
            <option key={t} value={t}>
              {utilityServiceBn(t)}
            </option>
          ))}
        </select>
        <select
          name="provider"
          defaultValue={sp.provider ?? ""}
          className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">সব প্রোভাইডার</option>
          {UTILITY_PROVIDER_TYPES.map((p) => (
            <option key={p} value={p}>
              {utilityProviderBn(p)}
            </option>
          ))}
        </select>
        <select
          name="upazila"
          defaultValue={sp.upazila ?? ""}
          className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">সব উপজেলা</option>
          {(upazilas ?? []).map((u) => (
            <option key={u.id} value={u.slug}>
              {u.name_bn}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-2 gap-2">
          <select
            name="verified"
            defaultValue={sp.verified ?? ""}
            className="min-h-[40px] px-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">সব</option>
            <option value="yes">যাচাইকৃত</option>
            <option value="no">অযাচাই</option>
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
                <th className="text-left px-4 py-3">ধরন</th>
                <th className="text-left px-4 py-3">নাম</th>
                <th className="text-left px-4 py-3">প্রোভাইডার</th>
                <th className="text-left px-4 py-3">হটলাইন</th>
                <th className="text-left px-4 py-3">উপজেলা</th>
                <th className="text-left px-4 py-3">স্ট্যাটাস</th>
                <th className="text-left px-4 py-3">আপডেট</th>
                <th className="text-right px-4 py-3">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(utilities ?? []).length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-ink-subtle"
                  >
                    কোন ইউটিলিটি পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                (utilities ?? []).map((u) => (
                  <tr key={u.id} className="hover:bg-neutral-50/60">
                    <td className="px-3 py-3">
                      <BulkRowCheckbox
                        id={u.id}
                        label={`${u.name_bn ?? u.name_en} নির্বাচন`}
                      />
                    </td>
                    <td className="px-4 py-3 text-lg" aria-label={u.service_type}>
                      {utilityServiceIcon(u.service_type)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">
                        {u.name_bn ?? u.name_en}
                      </div>
                      <div className="text-xs text-ink-subtle">{u.name_en}</div>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {u.provider_type ? utilityProviderBn(u.provider_type) : "—"}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {u.hotline ?? u.phone ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {u.upazila?.name_bn ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                          u.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-100 text-neutral-600"
                        }`}
                      >
                        {u.status}
                      </span>
                      {u.is_verified ? (
                        <span className="ml-1 text-[10px] font-semibold bg-success/10 text-success px-2 py-0.5 rounded-full">
                          ✓
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-subtle">
                      {fmtDate(u.updated_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/utilities/${u.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md border border-border hover:bg-neutral-100"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          ভিউ
                        </Link>
                        <PermissionGate permission="entities.update">
                          <Link
                            href={`/admin/utilities/${u.id}/edit`}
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
                href={`/admin/utilities?${new URLSearchParams({ ...sp, page: String(page - 1) }).toString()}`}
                className="px-3 py-1.5 rounded-md border border-border hover:bg-neutral-50"
              >
                ← আগে
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link
                href={`/admin/utilities?${new URLSearchParams({ ...sp, page: String(page + 1) }).toString()}`}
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
