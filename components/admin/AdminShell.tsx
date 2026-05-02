"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useState } from "react";
import {
  Activity,
  Ambulance,
  Droplet,
  ExternalLink,
  FileText,
  Flag,
  Hospital,
  LayoutDashboard,
  Landmark,
  ListTree,
  Menu,
  Settings,
  Settings2,
  Stethoscope,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  ROLE_BADGE_CLASSES,
  ROLE_LABELS,
  hasPermission,
  type Permission,
  type AdminRole,
} from "@/lib/permissions";
import { SignOutButton } from "@/components/admin/SignOutButton";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  permission?: Permission;
  badgeKey?: "reports";
  group?: "config";
};

const NAV_ITEMS: NavItem[] = [
  { href: "/admin", label: "ড্যাশবোর্ড", icon: LayoutDashboard },
  {
    href: "/admin/doctors",
    label: "ডাক্তার",
    icon: Stethoscope,
    permission: "entities.view",
  },
  {
    href: "/admin/hospitals",
    label: "হাসপাতাল",
    icon: Hospital,
    permission: "entities.view",
  },
  {
    href: "/admin/gov-offices",
    label: "সরকারি অফিস",
    icon: Landmark,
    permission: "entities.view",
  },
  {
    href: "/admin/utilities",
    label: "ইউটিলিটি সেবা",
    icon: Zap,
    permission: "entities.view",
  },
  {
    href: "/admin/ambulance",
    label: "অ্যাম্বুলেন্স",
    icon: Ambulance,
    permission: "entities.view",
  },
  {
    href: "/admin/blood-banks",
    label: "রক্ত সংগ্রহ",
    icon: Droplet,
    permission: "entities.view",
  },
  {
    href: "/admin/reports",
    label: "রিপোর্ট",
    icon: Flag,
    permission: "reports.view",
    badgeKey: "reports",
  },
  {
    href: "/admin/team",
    label: "অ্যাডমিন টিম",
    icon: Users,
    permission: "admins.view",
  },
  {
    href: "/admin/activity",
    label: "অ্যাক্টিভিটি লগ",
    icon: Activity,
    permission: "activity.view",
  },
  { href: "/admin/settings", label: "প্রোফাইল সেটিংস", icon: Settings },
  {
    href: "/admin/settings/site",
    label: "সাইট সেটিংস",
    icon: Settings2,
    permission: "settings.view",
    group: "config",
  },
  {
    href: "/admin/navigation",
    label: "মেনু ব্যবস্থাপনা",
    icon: ListTree,
    permission: "navigation.manage",
    group: "config",
  },
  {
    href: "/admin/pages",
    label: "পেজ ব্যবস্থাপনা",
    icon: FileText,
    permission: "pages.manage",
    group: "config",
  },
];

function initials(name: string | null, email: string): string {
  const source = (name ?? email).trim();
  const parts = source.split(/\s+/).slice(0, 2);
  return (
    parts
      .map((p) => p[0] ?? "")
      .join("")
      .toUpperCase() || "?"
  );
}

function findNavTitle(pathname: string): string | null {
  const match = [...NAV_ITEMS]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (n) =>
        pathname === n.href ||
        (n.href !== "/admin" && pathname.startsWith(n.href + "/")),
    );
  return match?.label ?? null;
}

type AdminShellProps = {
  admin: {
    id: string;
    email: string;
    full_name: string | null;
    role: AdminRole;
  };
  pendingReports: number;
  children: ReactNode;
};

export function AdminShell({ admin, pendingReports, children }: AdminShellProps) {
  const pathname = usePathname() ?? "/admin";
  const [drawerOpen, setDrawerOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter(
    (n) => !n.permission || hasPermission(admin.role, n.permission),
  );

  const pageTitle = findNavTitle(pathname);

  const sidebarInner = (
    <>
      <div className="px-5 pt-6 pb-4">
        <div className="font-display text-lg font-bold leading-tight">
          সিরাজগঞ্জ সেবা
        </div>
        <div className="text-white/60 text-xs uppercase tracking-wide mt-0.5">
          অ্যাডমিন প্যানেল
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Admin">
        <ul className="space-y-1">
          {(() => {
            const rendered: ReactNode[] = [];
            let configHeaderShown = false;
            visibleItems.forEach((item) => {
              if (item.group === "config" && !configHeaderShown) {
                rendered.push(
                  <li
                    key="__config_header"
                    className="px-3 pt-4 pb-1 text-[10px] uppercase tracking-wider text-white/50 font-semibold"
                  >
                    সাইট কনফিগারেশন
                  </li>,
                );
                configHeaderShown = true;
              }
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname === item.href ||
                    pathname.startsWith(item.href + "/");
              rendered.push(
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      active
                        ? "bg-primary text-white"
                        : "text-white/80 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r bg-accent"
                      />
                    ) : null}
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badgeKey === "reports" && pendingReports > 0 ? (
                      <span className="shrink-0 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-semibold bg-emergency text-white">
                        {pendingReports}
                      </span>
                    ) : null}
                  </Link>
                </li>,
              );
            });
            return rendered;
          })()}
        </ul>
      </nav>

      <div className="border-t border-white/10 px-4 py-4 text-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center font-semibold text-white text-sm">
            {initials(admin.full_name, admin.email)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-white truncate">
              {admin.full_name ?? admin.email}
            </div>
            <div className="text-white/60 text-xs truncate">{admin.email}</div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span
            className={`inline-flex items-center text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full ring-1 ${ROLE_BADGE_CLASSES[admin.role]}`}
          >
            {ROLE_LABELS[admin.role]}
          </span>
          <SignOutButton />
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-neutral-50 text-ink">
      {/* Desktop sidebar */}
      <aside
        className="hidden lg:flex fixed inset-y-0 left-0 w-64 flex-col bg-neutral-900 text-white"
        aria-label="Admin sidebar"
      >
        {sidebarInner}
      </aside>

      {/* Mobile drawer */}
      {drawerOpen ? (
        <div
          role="presentation"
          className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="fixed inset-y-0 left-0 w-72 bg-neutral-900 text-white flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 pt-3">
              <div className="font-semibold">মেনু</div>
              <button
                type="button"
                aria-label="বন্ধ করুন"
                onClick={() => setDrawerOpen(false)}
                className="p-2 text-white/70 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {sidebarInner}
          </div>
        </div>
      ) : null}

      {/* Content */}
      <div className="lg:ml-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-surface border-b border-border">
          <div className="flex items-center gap-3 px-4 md:px-6 h-14">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 -ml-2 text-ink-muted hover:text-ink"
              aria-label="মেনু খুলুন"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex-1 min-w-0">
              <nav aria-label="Breadcrumb" className="text-sm">
                <ol className="flex items-center gap-2 text-ink-subtle">
                  <li>
                    <Link href="/admin" className="hover:text-primary">
                      ড্যাশবোর্ড
                    </Link>
                  </li>
                  {pageTitle && pathname !== "/admin" ? (
                    <>
                      <li aria-hidden="true">/</li>
                      <li className="text-ink font-medium truncate">
                        {pageTitle}
                      </li>
                    </>
                  ) : null}
                </ol>
              </nav>
            </div>
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-primary transition-colors"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              পাবলিক সাইট দেখুন
            </Link>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
