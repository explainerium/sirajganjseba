import Link from "next/link";
import { cookies } from "next/headers";
import { ExternalLink, Pencil, Plus, Search } from "lucide-react";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import type { Specialty, Upazila } from "@/types/database";
import { toBanglaDigits } from "@/lib/format";
import { PermissionGate } from "@/components/admin/PermissionGate";
import {
  BulkSelectionProvider,
  BulkSelectAll,
  BulkRowCheckbox,
} from "@/components/admin/BulkSelection";
import { hasPermission } from "@/lib/permissions";

type DoctorRow = {
  id: string;
  slug: string;
  name_en: string;
  name_bn: string | null;
  phone: string | null;
  is_verified: boolean;
  status: string;
  updated_at: string;
  specialty: { name_bn: string } | null;
  upazila: { name_bn: string } | null;
};

type SearchParams = {
  q?: string;
  specialty?: string;
  upazila?: string;
  verified?: string;
  status?: string;
  page?: string;
};

const PAGE_SIZE = 20;

function fmtDate(iso: string): string {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export default async function AdminDoctorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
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

  const [specialtiesRes, upazilasRes] = await Promise.all([
    supabase
      .from("specialties")
      .select("id, slug, name_bn, sort_order")
      .order("sort_order")
      .returns<Array<Pick<Specialty, "id" | "slug" | "name_bn" | "sort_order">>>(),
    supabase
      .from("upazilas")
      .select("id, slug, name_bn")
      .order("id")
      .returns<Array<Pick<Upazila, "id" | "slug" | "name_bn">>>(),
  ]);

  const specialtyId = sp.specialty
    ? specialtiesRes.data?.find((s) => s.slug === sp.specialty)?.id ?? null
    : null;
  const upazilaId = sp.upazila
    ? upazilasRes.data?.find((u) => u.slug === sp.upazila)?.id ?? null
    : null;

  let q = supabase
    .from("doctors")
    .select(
      `id, slug, name_en, name_bn, phone, is_verified, status, updated_at,
       specialty:specialties!doctors_specialty_id_fkey(name_bn),
       upazila:upazilas!doctors_upazila_id_fkey(name_bn)`,
      { count: "exact" },
    );

  if (sp.q?.trim()) {
    const pattern = `%${sp.q.trim()}%`;
    q = q.or(`name_en.ilike.${pattern},name_bn.ilike.${pattern}`);
  }
  if (specialtyId) q = q.eq("specialty_id", specialtyId);
  if (upazilaId) q = q.eq("upazila_id", upazilaId);
  if (sp.verified === "yes") q = q.eq("is_verified", true);
  if (sp.verified === "no") q = q.eq("is_verified", false);
  if (sp.status) q = q.eq("status", sp.status);

  const {
    data: doctors,
    count,
    error,
  } = await q
    .order("updated_at", { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)
    .returns<DoctorRow[]>();

  if (error) console.error("[admin/doctors list] error:", error);

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function buildHref(patch: Partial<SearchParams>) {
    const next = new URLSearchParams();
    const merged: SearchParams = { ...sp, ...patch };
    Object.entries(merged).forEach(([k, v]) => {
      if (v) next.set(k, String(v));
    });
    const qs = next.toString();
    return qs ? `/admin/doctors?${qs}` : "/admin/doctors";
  }

  const pageIds = (doctors ?? []).map((d) => d.id);

  return (
    <BulkSelectionProvider
      entityType="doctor"
      pageIds={pageIds}
      permissions={bulkPerms}
    >
    <div className="px-4 md:px-8 py-6">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">ডাক্তার</h1>
          <p className="mt-1 text-ink-muted text-sm">
            মোট {toBanglaDigits(total)} জন · পৃষ্ঠা {toBanglaDigits(page)} /{" "}
            {toBanglaDigits(totalPages)}
          </p>
        </div>
        <PermissionGate permission="entities.create">
          <Link
            href="/admin/doctors/new"
            className="inline-flex items-center gap-2 bg-primary text-white font-semibold px-4 py-2.5 min-h-[44px] rounded-xl hover:bg-primary-light"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            নতুন ডাক্তার
          </Link>
        </PermissionGate>
      </div>

      {/* Filters */}
      <form
        method="GET"
        action="/admin/doctors"
        className="bg-surface border border-border rounded-2xl p-4 mb-4 grid grid-cols-1 md:grid-cols-5 gap-3"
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
          name="specialty"
          defaultValue={sp.specialty ?? ""}
          className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">সব বিশেষত্ব</option>
          {(specialtiesRes.data ?? []).map((s) => (
            <option key={s.id} value={s.slug}>
              {s.name_bn}
            </option>
          ))}
        </select>
        <select
          name="upazila"
          defaultValue={sp.upazila ?? ""}
          className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">সব উপজেলা</option>
          {(upazilasRes.data ?? []).map((u) => (
            <option key={u.id} value={u.slug}>
              {u.name_bn}
            </option>
          ))}
        </select>
        <div className="grid grid-cols-3 gap-2">
          <select
            name="verified"
            defaultValue={sp.verified ?? ""}
            className="min-h-[40px] px-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">সব</option>
            <option value="yes">যাচাইকৃত</option>
            <option value="no">অযাচাই</option>
          </select>
          <select
            name="status"
            defaultValue={sp.status ?? ""}
            className="min-h-[40px] px-2 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">সব</option>
            <option value="active">সক্রিয়</option>
            <option value="inactive">নিষ্ক্রিয়</option>
            <option value="pending_review">পর্যালোচনা</option>
          </select>
          <button
            type="submit"
            className="min-h-[40px] px-3 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-light"
          >
            প্রয়োগ
          </button>
        </div>
      </form>

      {/* Table */}
      <div className="bg-surface border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-ink-subtle text-xs uppercase tracking-wide">
              <tr>
                <th className="px-3 py-3 w-10">
                  <BulkSelectAll />
                </th>
                <th className="text-left px-4 py-3">নাম</th>
                <th className="text-left px-4 py-3">বিশেষত্ব</th>
                <th className="text-left px-4 py-3">উপজেলা</th>
                <th className="text-left px-4 py-3">ফোন</th>
                <th className="text-left px-4 py-3">যাচাই</th>
                <th className="text-left px-4 py-3">স্ট্যাটাস</th>
                <th className="text-left px-4 py-3">আপডেট</th>
                <th className="text-right px-4 py-3">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(doctors ?? []).length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-10 text-center text-ink-subtle"
                  >
                    কোন ডাক্তার পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                (doctors ?? []).map((d) => (
                  <tr key={d.id} className="hover:bg-neutral-50/60">
                    <td className="px-3 py-3">
                      <BulkRowCheckbox
                        id={d.id}
                        label={`${d.name_bn ?? d.name_en} নির্বাচন`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-ink">
                        {d.name_bn ?? d.name_en}
                      </div>
                      <div className="text-xs text-ink-subtle">
                        {d.name_en}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {d.specialty?.name_bn ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {d.upazila?.name_bn ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {d.phone ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      {d.is_verified ? (
                        <span className="text-[10px] uppercase font-semibold bg-success/10 text-success px-2 py-0.5 rounded-full">
                          ✓ যাচাইকৃত
                        </span>
                      ) : (
                        <span className="text-[10px] text-ink-subtle">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                          d.status === "active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-neutral-100 text-neutral-600"
                        }`}
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-subtle">
                      {fmtDate(d.updated_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          href={`/doctors/${d.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md border border-border hover:bg-neutral-100"
                          aria-label="পাবলিক প্রোফাইল দেখুন"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          ভিউ
                        </Link>
                        <PermissionGate permission="entities.update">
                          <Link
                            href={`/admin/doctors/${d.id}/edit`}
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

      {/* Pagination */}
      {totalPages > 1 ? (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
          <div className="text-ink-subtle">
            {toBanglaDigits(offset + 1)}–
            {toBanglaDigits(Math.min(offset + PAGE_SIZE, total))} / {toBanglaDigits(total)}
          </div>
          <div className="flex items-center gap-2">
            {page > 1 ? (
              <Link
                href={buildHref({ page: String(page - 1) })}
                className="px-3 py-1.5 rounded-md border border-border hover:bg-neutral-50"
              >
                ← আগে
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link
                href={buildHref({ page: String(page + 1) })}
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
