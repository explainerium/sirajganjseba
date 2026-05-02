import Link from "next/link";
import { cookies } from "next/headers";
import {
  Activity,
  Flag,
  Hospital,
  Landmark,
  Plus,
  Stethoscope,
  Zap,
} from "lucide-react";
import { getAdminUser, actionLabelBn } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { hasPermission } from "@/lib/permissions";
import { toBanglaDigits } from "@/lib/format";
import { ROLE_LABELS } from "@/lib/permissions";
import { PermissionGate } from "@/components/admin/PermissionGate";

type RecentActivity = {
  id: number;
  admin_email: string;
  action: string;
  entity_type: string | null;
  entity_name: string | null;
  created_at: string;
};

type PendingReport = {
  id: string;
  entity_type: string;
  issue_type: string;
  description: string | null;
  created_at: string;
};

type SpecialtyCount = {
  name_bn: string;
  total: number;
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

function banglaToday(): string {
  return new Intl.DateTimeFormat("bn-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

export default async function AdminDashboardPage() {
  const admin = await getAdminUser();
  if (!admin) return null; // layout guard already redirected

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [
    doctorsRes,
    hospitalsRes,
    officesRes,
    utilitiesRes,
    pendingRes,
    activityRes,
  ] = await Promise.all([
    supabase
      .from("doctors")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("hospitals")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("government_offices")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("utility_services")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    hasPermission(admin.role, "reports.view")
      ? supabase
          .from("user_reports")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending")
      : Promise.resolve({ count: 0 }),
    supabase
      .from("admin_activity_log")
      .select("id, admin_email, action, entity_type, entity_name, created_at")
      .order("created_at", { ascending: false })
      .limit(10)
      .returns<RecentActivity[]>(),
  ]);

  const recentReports = hasPermission(admin.role, "reports.view")
    ? (
        await supabase
          .from("user_reports")
          .select("id, entity_type, issue_type, description, created_at")
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(5)
          .returns<PendingReport[]>()
      ).data ?? []
    : [];

  // Top 10 specialties by doctor count
  const { data: specialtyRows } = await supabase
    .from("doctors")
    .select(
      "specialty:specialties!doctors_specialty_id_fkey(name_bn)",
    )
    .eq("status", "active")
    .not("specialty_id", "is", null)
    .returns<Array<{ specialty: { name_bn: string } | null }>>();

  const specialtyCountMap = new Map<string, number>();
  (specialtyRows ?? []).forEach((r) => {
    const name = r.specialty?.name_bn;
    if (!name) return;
    specialtyCountMap.set(name, (specialtyCountMap.get(name) ?? 0) + 1);
  });
  const topSpecialties: SpecialtyCount[] = Array.from(
    specialtyCountMap.entries(),
  )
    .map(([name_bn, total]) => ({ name_bn, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);
  const maxSpecialty = topSpecialties[0]?.total ?? 1;

  const stats = [
    {
      label: "সক্রিয় ডাক্তার",
      value: doctorsRes.count ?? 0,
      icon: Stethoscope,
      accent: "text-blue-700 bg-blue-50",
    },
    {
      label: "সক্রিয় হাসপাতাল",
      value: hospitalsRes.count ?? 0,
      icon: Hospital,
      accent: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "সক্রিয় অফিস",
      value: officesRes.count ?? 0,
      icon: Landmark,
      accent: "text-amber-700 bg-amber-50",
    },
    {
      label: "ইউটিলিটি সেবা",
      value: utilitiesRes.count ?? 0,
      icon: Zap,
      accent: "text-violet-700 bg-violet-50",
    },
    {
      label: "অমীমাংসিত রিপোর্ট",
      value: pendingRes.count ?? 0,
      icon: Flag,
      accent: "text-red-700 bg-red-50",
      pulse: (pendingRes.count ?? 0) > 0,
    },
  ];

  return (
    <div className="px-4 md:px-8 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">
          স্বাগতম, {admin.full_name ?? admin.email}
        </h1>
        <p className="mt-1 text-ink-muted">
          আপনার ভূমিকা:{" "}
          <span className="font-semibold text-ink">
            {ROLE_LABELS[admin.role]}
          </span>
          <span className="text-ink-subtle"> · {banglaToday()}</span>
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon, accent, pulse }) => (
          <div
            key={label}
            className="bg-surface border border-border rounded-2xl p-5"
          >
            <div
              className={`inline-flex w-10 h-10 rounded-full items-center justify-center ${accent}`}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div
              className={`mt-3 font-display text-3xl font-bold text-ink ${pulse ? "animate-pulse" : ""}`}
            >
              {toBanglaDigits(value)}
            </div>
            <div className="text-sm text-ink-muted">{label}</div>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        <div className="space-y-6">
          {/* Quick actions */}
          <section className="bg-surface border border-border rounded-2xl p-5">
            <h2 className="font-display text-xl font-bold text-ink mb-4">
              দ্রুত কাজ
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <PermissionGate permission="entities.create">
                <Link
                  href="/admin/doctors/new"
                  className="flex flex-col items-center text-center gap-2 p-4 rounded-xl border border-dashed border-border hover:border-primary hover:bg-primary-50/50 transition-colors"
                >
                  <Plus className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span className="text-sm font-medium text-ink">নতুন ডাক্তার</span>
                </Link>
              </PermissionGate>
              <PermissionGate permission="entities.create">
                <Link
                  href="/admin/hospitals/new"
                  className="flex flex-col items-center text-center gap-2 p-4 rounded-xl border border-dashed border-border hover:border-primary hover:bg-primary-50/50 transition-colors"
                >
                  <Plus className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span className="text-sm font-medium text-ink">নতুন হাসপাতাল</span>
                </Link>
              </PermissionGate>
              <PermissionGate permission="entities.create">
                <Link
                  href="/admin/gov-offices/new"
                  className="flex flex-col items-center text-center gap-2 p-4 rounded-xl border border-dashed border-border hover:border-primary hover:bg-primary-50/50 transition-colors"
                >
                  <Plus className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span className="text-sm font-medium text-ink">নতুন অফিস</span>
                </Link>
              </PermissionGate>
              <PermissionGate permission="reports.view">
                <Link
                  href="/admin/reports"
                  className="flex flex-col items-center text-center gap-2 p-4 rounded-xl border border-dashed border-border hover:border-primary hover:bg-primary-50/50 transition-colors"
                >
                  <Flag className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span className="text-sm font-medium text-ink">রিপোর্ট দেখুন</span>
                </Link>
              </PermissionGate>
            </div>
          </section>

          {/* Top specialties chart */}
          {topSpecialties.length > 0 ? (
            <section className="bg-surface border border-border rounded-2xl p-5">
              <h2 className="font-display text-xl font-bold text-ink mb-4">
                শীর্ষ বিশেষজ্ঞ (ডাক্তার সংখ্যা অনুযায়ী)
              </h2>
              <ul className="space-y-2.5">
                {topSpecialties.map((s) => {
                  const pct = Math.round((s.total / maxSpecialty) * 100);
                  return (
                    <li key={s.name_bn}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-ink-muted truncate">{s.name_bn}</span>
                        <span className="font-semibold text-ink">
                          {toBanglaDigits(s.total)}
                        </span>
                      </div>
                      <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {/* Recent pending reports */}
          {hasPermission(admin.role, "reports.view") && recentReports.length > 0 ? (
            <section className="bg-surface border border-border rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-xl font-bold text-ink">
                  সাম্প্রতিক অমীমাংসিত রিপোর্ট
                </h2>
                <Link
                  href="/admin/reports"
                  className="text-sm text-primary hover:underline"
                >
                  সব দেখুন →
                </Link>
              </div>
              <ul className="divide-y divide-border">
                {recentReports.map((r) => (
                  <li key={r.id} className="py-3 flex items-start gap-3">
                    <span className="text-lg" aria-hidden="true">
                      <Flag className="h-4 w-4 text-red-600 mt-1" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-ink">
                        <span className="font-medium">{r.entity_type}</span> ·{" "}
                        <span className="text-ink-muted">{r.issue_type}</span>
                      </div>
                      {r.description ? (
                        <div className="text-xs text-ink-muted truncate">
                          {r.description}
                        </div>
                      ) : null}
                      <div className="text-[11px] text-ink-subtle mt-0.5">
                        {timeAgoBn(r.created_at)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        {/* Activity feed */}
        <aside className="bg-surface border border-border rounded-2xl p-5 h-fit">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-bold text-ink">
              সাম্প্রতিক অ্যাক্টিভিটি
            </h2>
            <Link
              href="/admin/activity"
              className="text-sm text-primary hover:underline"
            >
              সব
            </Link>
          </div>
          {(activityRes.data ?? []).length === 0 ? (
            <div className="text-sm text-ink-subtle py-6 text-center">
              <Activity
                className="h-6 w-6 text-ink-subtle mx-auto mb-2"
                aria-hidden="true"
              />
              এখনো কোন অ্যাক্টিভিটি নেই।
            </div>
          ) : (
            <ul className="space-y-3">
              {(activityRes.data ?? []).map((a) => (
                <li key={a.id} className="flex gap-3">
                  <div className="shrink-0 w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1 min-w-0 text-sm">
                    <div className="text-ink">
                      <span className="font-medium">{a.admin_email}</span>{" "}
                      <span className="text-ink-muted">
                        {actionLabelBn(a.action)}
                      </span>
                      {a.entity_name ? (
                        <>
                          {" "}
                          <span className="font-medium">{a.entity_name}</span>
                        </>
                      ) : null}
                    </div>
                    <div className="text-[11px] text-ink-subtle mt-0.5">
                      {timeAgoBn(a.created_at)}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
