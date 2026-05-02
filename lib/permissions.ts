export type AdminRole =
  | "super_admin"
  | "admin"
  | "editor"
  | "moderator"
  | "viewer";

export const ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "সুপার অ্যাডমিন",
  admin: "অ্যাডমিন",
  editor: "এডিটর",
  moderator: "মডারেটর",
  viewer: "ভিউয়ার",
};

export const ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  super_admin: "সব কিছু করতে পারেন, নতুন অ্যাডমিন তৈরি ও ডিলিট করতে পারেন",
  admin: "সব তথ্য পরিচালনা, রিপোর্ট সমাধান, এডিটর/মডারেটর আমন্ত্রণ",
  editor: "ডাক্তার/হাসপাতাল/অফিস যোগ ও সম্পাদনা (ডিলিট বা যাচাই নয়)",
  moderator: "শুধুমাত্র ইউজার রিপোর্ট পর্যালোচনা",
  viewer: "শুধুমাত্র পড়ার অধিকার, পরিসংখ্যান দেখা",
};

export const ROLE_BADGE_CLASSES: Record<AdminRole, string> = {
  super_admin: "bg-red-50 text-red-700 ring-red-100",
  admin: "bg-violet-50 text-violet-700 ring-violet-100",
  editor: "bg-blue-50 text-blue-700 ring-blue-100",
  moderator: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  viewer: "bg-neutral-100 text-neutral-700 ring-neutral-200",
};

export const ADMIN_ROLE_OPTIONS: AdminRole[] = [
  "super_admin",
  "admin",
  "editor",
  "moderator",
  "viewer",
];

export type Permission =
  | "entities.view"
  | "entities.create"
  | "entities.update"
  | "entities.delete"
  | "entities.verify"
  | "entities.restore"
  | "reports.view"
  | "reports.resolve"
  | "admins.view"
  | "admins.invite"
  | "admins.manage"
  | "admins.delete"
  | "activity.view"
  | "settings.view"
  | "settings.update"
  | "navigation.manage"
  | "pages.manage"
  | "bulk.actions";

export const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  super_admin: [
    "entities.view",
    "entities.create",
    "entities.update",
    "entities.delete",
    "entities.verify",
    "entities.restore",
    "reports.view",
    "reports.resolve",
    "admins.view",
    "admins.invite",
    "admins.manage",
    "admins.delete",
    "activity.view",
    "settings.view",
    "settings.update",
    "navigation.manage",
    "pages.manage",
    "bulk.actions",
  ],
  admin: [
    "entities.view",
    "entities.create",
    "entities.update",
    "entities.delete",
    "entities.verify",
    "entities.restore",
    "reports.view",
    "reports.resolve",
    "admins.view",
    "admins.invite",
    "activity.view",
    "settings.view",
    "settings.update",
    "navigation.manage",
    "pages.manage",
    "bulk.actions",
  ],
  editor: [
    "entities.view",
    "entities.create",
    "entities.update",
    "activity.view",
    "bulk.actions",
  ],
  moderator: [
    "entities.view",
    "reports.view",
    "reports.resolve",
    "activity.view",
  ],
  viewer: ["entities.view", "activity.view"],
};

export function hasPermission(
  role: AdminRole | null | undefined,
  permission: Permission,
): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function hasAnyPermission(
  role: AdminRole | null | undefined,
  permissions: Permission[],
): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

export function isAdminRole(value: unknown): value is AdminRole {
  return (
    typeof value === "string" &&
    (ROLE_PERMISSIONS as Record<string, unknown>)[value] !== undefined
  );
}
