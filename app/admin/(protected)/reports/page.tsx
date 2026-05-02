import Link from "next/link";
import { cookies } from "next/headers";
import { ExternalLink, Pencil } from "lucide-react";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { toBanglaDigits } from "@/lib/format";
import { ReportRowActions } from "@/components/admin/ReportRowActions";
import { PermissionGate } from "@/components/admin/PermissionGate";

type ReportRow = {
  id: string;
  entity_type: string;
  entity_id: string;
  issue_type: string;
  description: string | null;
  reporter_phone: string | null;
  status: string;
  admin_notes: string | null;
  created_at: string;
};

const ISSUE_BN: Record<string, string> = {
  wrong_phone: "ভুল ফোন",
  wrong_address: "ভুল ঠিকানা",
  doctor_moved: "ডাক্তার স্থানান্তরিত",
  closed_permanently: "স্থায়ীভাবে বন্ধ",
  wrong_hours: "ভুল সময়সূচি",
  wrong_fee: "ভুল ফি",
  other: "অন্যান্য",
};

const ENTITY_BN: Record<string, string> = {
  doctor: "ডাক্তার",
  hospital: "হাসপাতাল",
  gov_office: "সরকারি অফিস",
  emergency: "জরুরি নম্বর",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-l-amber-400",
  verified: "bg-yellow-50 text-yellow-700 border-l-yellow-400",
  resolved: "bg-emerald-50 text-emerald-700 border-l-emerald-400",
  rejected: "bg-neutral-100 text-neutral-600 border-l-neutral-300",
};

function timeAgoBn(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "এইমাত্র";
  if (mins < 60) return `${toBanglaDigits(mins)} মিনিট আগে`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${toBanglaDigits(hours)} ঘণ্টা আগে`;
  const days = Math.floor(hours / 24);
  return `${toBanglaDigits(days)} দিন আগে`;
}

const ENTITY_PATH: Record<string, string> = {
  doctor: "doctors",
  hospital: "hospitals",
  gov_office: "gov-offices",
};

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; entity?: string }>;
}) {
  await requirePermission("reports.view");
  const sp = await searchParams;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  let q = supabase
    .from("user_reports")
    .select(
      "id, entity_type, entity_id, issue_type, description, reporter_phone, status, admin_notes, created_at",
    );
  if (sp.status) q = q.eq("status", sp.status);
  if (sp.entity) q = q.eq("entity_type", sp.entity);

  const { data: reports, error } = await q
    .order("created_at", { ascending: false })
    .limit(100)
    .returns<ReportRow[]>();

  if (error) console.error("[reports list] error:", error);

  // Pre-fetch entity names for nicer display
  const ids = {
    doctor: [] as string[],
    hospital: [] as string[],
    gov_office: [] as string[],
  };
  (reports ?? []).forEach((r) => {
    if (r.entity_type in ids) {
      ids[r.entity_type as keyof typeof ids].push(r.entity_id);
    }
  });
  const nameMap = new Map<string, { name: string; slug: string }>();
  if (ids.doctor.length) {
    const { data } = await supabase
      .from("doctors")
      .select("id, name_bn, name_en, slug")
      .in("id", ids.doctor);
    (data ?? []).forEach((d) =>
      nameMap.set(d.id as string, {
        name: (d.name_bn as string) ?? (d.name_en as string),
        slug: d.slug as string,
      }),
    );
  }
  if (ids.hospital.length) {
    const { data } = await supabase
      .from("hospitals")
      .select("id, name_bn, name_en, slug")
      .in("id", ids.hospital);
    (data ?? []).forEach((h) =>
      nameMap.set(h.id as string, {
        name: (h.name_bn as string) ?? (h.name_en as string),
        slug: h.slug as string,
      }),
    );
  }
  if (ids.gov_office.length) {
    const { data } = await supabase
      .from("government_offices")
      .select("id, name_bn, name_en, slug")
      .in("id", ids.gov_office);
    (data ?? []).forEach((o) =>
      nameMap.set(o.id as string, {
        name: (o.name_bn as string) ?? (o.name_en as string),
        slug: o.slug as string,
      }),
    );
  }

  return (
    <div className="px-4 md:px-8 py-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-ink">রিপোর্ট কিউ</h1>
        <p className="mt-1 text-ink-muted text-sm">
          ইউজার-রিপোর্ট পর্যালোচনা ও সমাধান
        </p>
      </div>

      {/* Filters */}
      <form
        method="GET"
        action="/admin/reports"
        className="bg-surface border border-border rounded-2xl p-4 mb-4 flex flex-wrap items-end gap-3"
      >
        <div>
          <label className="block text-xs font-semibold text-ink-subtle mb-1">
            স্ট্যাটাস
          </label>
          <select
            name="status"
            defaultValue={sp.status ?? ""}
            className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">সব</option>
            <option value="pending">অমীমাংসিত</option>
            <option value="verified">যাচাইকৃত</option>
            <option value="resolved">সমাধানকৃত</option>
            <option value="rejected">বাতিল</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink-subtle mb-1">
            ধরন
          </label>
          <select
            name="entity"
            defaultValue={sp.entity ?? ""}
            className="min-h-[40px] px-3 rounded-lg border border-border text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="">সব</option>
            {Object.entries(ENTITY_BN).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="min-h-[40px] px-4 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-light"
        >
          প্রয়োগ
        </button>
      </form>

      <div className="space-y-3">
        {(reports ?? []).length === 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-10 text-center text-ink-subtle">
            কোন রিপোর্ট নেই।
          </div>
        ) : (
          (reports ?? []).map((r) => {
            const entityMeta = nameMap.get(r.entity_id);
            const statusClass = STATUS_STYLES[r.status] ?? STATUS_STYLES.pending;
            const entityPath = ENTITY_PATH[r.entity_type];
            return (
              <article
                key={r.id}
                className={`bg-surface border border-border rounded-2xl p-4 md:p-5 border-l-4 ${statusClass}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                        {ENTITY_BN[r.entity_type] ?? r.entity_type}
                      </span>
                      <span
                        className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${statusClass}`}
                      >
                        {r.status}
                      </span>
                      <span className="text-xs text-ink-subtle">
                        · {ISSUE_BN[r.issue_type] ?? r.issue_type}
                      </span>
                    </div>
                    <div className="mt-1 font-medium text-ink">
                      {entityMeta?.name ?? r.entity_id}
                    </div>
                    {r.description ? (
                      <p className="mt-1 text-sm text-ink-muted">
                        {r.description}
                      </p>
                    ) : null}
                    <div className="mt-2 text-xs text-ink-subtle flex flex-wrap gap-3">
                      <span>{timeAgoBn(r.created_at)}</span>
                      {r.reporter_phone ? (
                        <span>রিপোর্টার: {r.reporter_phone}</span>
                      ) : null}
                    </div>
                    {r.admin_notes ? (
                      <p className="mt-2 text-xs rounded-md bg-neutral-50 border border-border px-2 py-1 text-ink-muted">
                        অ্যাডমিন নোট: {r.admin_notes}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-1">
                      {entityMeta?.slug && entityPath ? (
                        <Link
                          href={`/${entityPath}/${entityMeta.slug}`}
                          target="_blank"
                          className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md border border-border hover:bg-neutral-100"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          ভিউ
                        </Link>
                      ) : null}
                      {entityPath ? (
                        <PermissionGate permission="entities.update">
                          <Link
                            href={`/admin/${entityPath}/${r.entity_id}/edit`}
                            className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md bg-primary-50 text-primary hover:bg-primary-100"
                          >
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            এডিট
                          </Link>
                        </PermissionGate>
                      ) : null}
                    </div>
                    <PermissionGate permission="reports.resolve">
                      <ReportRowActions
                        reportId={r.id}
                        currentStatus={r.status}
                      />
                    </PermissionGate>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
