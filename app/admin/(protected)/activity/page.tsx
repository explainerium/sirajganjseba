import { cookies } from "next/headers";
import { requirePermission, actionLabelBn } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { toBanglaDigits } from "@/lib/format";

type ActivityRow = {
  id: number;
  admin_id: string | null;
  admin_email: string;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  entity_name: string | null;
  changes: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
};

const PAGE_SIZE = 50;

function fmtDateTime(iso: string): string {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

const ACTION_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "", label: "সব" },
  { value: "create", label: "যোগ" },
  { value: "update", label: "সম্পাদনা" },
  { value: "delete", label: "ডিলিট" },
  { value: "verify", label: "যাচাই" },
  { value: "invite", label: "আমন্ত্রণ" },
  { value: "role_change", label: "ভূমিকা পরিবর্তন" },
  { value: "activate", label: "সক্রিয়" },
  { value: "deactivate", label: "নিষ্ক্রিয়" },
  { value: "report_resolve", label: "রিপোর্ট সমাধান" },
  { value: "report_verify", label: "রিপোর্ট যাচাই" },
  { value: "report_reject", label: "রিপোর্ট বাতিল" },
];

export default async function AdminActivityPage({
  searchParams,
}: {
  searchParams: Promise<{
    admin?: string;
    action?: string;
    entity?: string;
    page?: string;
  }>;
}) {
  await requirePermission("activity.view");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  let q = supabase.from("admin_activity_log").select(
    "id, admin_id, admin_email, action, entity_type, entity_id, entity_name, changes, ip_address, created_at",
    { count: "exact" },
  );

  if (sp.admin) q = q.eq("admin_id", sp.admin);
  if (sp.action) q = q.eq("action", sp.action);
  if (sp.entity) q = q.eq("entity_type", sp.entity);

  const { data: activities, count } = await q
    .order("created_at", { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)
    .returns<ActivityRow[]>();

  const { data: admins } = await supabase
    .from("admin_users")
    .select("id, email, full_name")
    .order("email");

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="px-4 md:px-8 py-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-ink">অ্যাক্টিভিটি লগ</h1>
        <p className="mt-1 text-ink-muted text-sm">
          মোট {toBanglaDigits(total)} টি রেকর্ড
        </p>
      </div>

      <form
        method="GET"
        action="/admin/activity"
        className="bg-surface border border-border rounded-2xl p-4 mb-4 flex flex-wrap items-end gap-3"
      >
        <div>
          <label className="block text-xs font-semibold text-ink-subtle mb-1">
            অ্যাডমিন
          </label>
          <select
            name="admin"
            defaultValue={sp.admin ?? ""}
            className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">সব</option>
            {(admins ?? []).map((a) => (
              <option key={a.id as string} value={a.id as string}>
                {(a.full_name as string) ?? (a.email as string)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink-subtle mb-1">
            অ্যাকশন
          </label>
          <select
            name="action"
            defaultValue={sp.action ?? ""}
            className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {ACTION_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink-subtle mb-1">
            এন্টিটি
          </label>
          <select
            name="entity"
            defaultValue={sp.entity ?? ""}
            className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">সব</option>
            <option value="doctor">ডাক্তার</option>
            <option value="hospital">হাসপাতাল</option>
            <option value="gov_office">সরকারি অফিস</option>
            <option value="user_report">রিপোর্ট</option>
            <option value="admin_user">অ্যাডমিন</option>
            <option value="admin_invitation">আমন্ত্রণ</option>
          </select>
        </div>
        <button
          type="submit"
          className="min-h-[40px] px-4 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-light"
        >
          প্রয়োগ
        </button>
      </form>

      <div className="bg-surface border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-neutral-50 text-ink-subtle text-xs uppercase tracking-wide">
              <tr>
                <th className="text-left px-4 py-3">সময়</th>
                <th className="text-left px-4 py-3">অ্যাডমিন</th>
                <th className="text-left px-4 py-3">অ্যাকশন</th>
                <th className="text-left px-4 py-3">এন্টিটি</th>
                <th className="text-left px-4 py-3">IP</th>
                <th className="text-left px-4 py-3">পরিবর্তন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(activities ?? []).length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-ink-subtle"
                  >
                    এখনো কোন অ্যাক্টিভিটি নেই।
                  </td>
                </tr>
              ) : (
                (activities ?? []).map((a) => (
                  <tr key={a.id} className="align-top">
                    <td className="px-4 py-3 text-xs text-ink-muted whitespace-nowrap">
                      {fmtDateTime(a.created_at)}
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {a.admin_email}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium text-ink">
                        {actionLabelBn(a.action)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-ink-muted">
                      {a.entity_type ? (
                        <>
                          <span className="text-xs text-ink-subtle">
                            {a.entity_type}
                          </span>
                          {a.entity_name ? (
                            <div className="font-medium text-ink">
                              {a.entity_name}
                            </div>
                          ) : null}
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-subtle">
                      {a.ip_address ?? "—"}
                    </td>
                    <td className="px-4 py-3">
                      {a.changes ? (
                        <details className="text-xs">
                          <summary className="cursor-pointer text-primary hover:underline">
                            দেখুন
                          </summary>
                          <pre className="mt-2 max-w-md whitespace-pre-wrap break-words rounded-md bg-neutral-50 border border-border p-2 font-mono text-[10px]">
                            {JSON.stringify(a.changes, null, 2)}
                          </pre>
                        </details>
                      ) : (
                        "—"
                      )}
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
              <a
                href={`/admin/activity?${new URLSearchParams({ ...sp, page: String(page - 1) }).toString()}`}
                className="px-3 py-1.5 rounded-md border border-border hover:bg-neutral-50"
              >
                ← আগে
              </a>
            ) : null}
            {page < totalPages ? (
              <a
                href={`/admin/activity?${new URLSearchParams({ ...sp, page: String(page + 1) }).toString()}`}
                className="px-3 py-1.5 rounded-md border border-border hover:bg-neutral-50"
              >
                পরে →
              </a>
            ) : null}
          </div>
        </nav>
      ) : null}
    </div>
  );
}
