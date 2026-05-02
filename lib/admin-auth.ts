import "server-only";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import {
  type AdminRole,
  type Permission,
  hasPermission,
} from "@/lib/permissions";

export type AdminUser = {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: AdminRole;
  is_active: boolean;
  invited_by: string | null;
  invitation_accepted_at: string | null;
  last_login: string | null;
  created_at: string;
  updated_at: string;
};

/**
 * Returns the current admin user or null if not signed in / not an admin.
 * Safe for use in Server Components.
 */
export async function getAdminUser(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("admin_users")
    .select(
      "id, email, full_name, phone, role, is_active, invited_by, invitation_accepted_at, last_login, created_at, updated_at",
    )
    .eq("id", user.id)
    .maybeSingle<AdminUser>();

  if (!data) return null;
  if (!data.is_active) return null;
  return data;
}

/**
 * Server helper: redirect away if the caller lacks a permission.
 * Call inside Server Component / Server Action / Route Handler.
 */
export async function requirePermission(
  permission: Permission,
): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  if (!hasPermission(admin.role, permission)) {
    redirect(`/admin/unauthorized?needed=${permission}`);
  }
  return admin;
}

export async function requireRole(roles: AdminRole[]): Promise<AdminUser> {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");
  if (!roles.includes(admin.role)) {
    redirect("/admin/unauthorized");
  }
  return admin;
}

export type ActivityAction =
  | "create"
  | "update"
  | "delete"
  | "verify"
  | "unverify"
  | "activate"
  | "deactivate"
  | "invite"
  | "cancel_invite"
  | "role_change"
  | "report_resolve"
  | "report_verify"
  | "report_reject"
  | "login";

export type ActivityInput = {
  admin: AdminUser;
  action: ActivityAction;
  entity_type?: string | null;
  entity_id?: string | null;
  entity_name?: string | null;
  changes?: Record<string, unknown> | null;
};

/**
 * Write a single row to admin_activity_log using the authenticated
 * Supabase client. INSERT policy on the table requires admin_id = auth.uid()
 * and an active admin role — which we've already verified via getAdminUser().
 *
 * Returns whether the insert succeeded; callers don't generally care.
 */
export async function logActivity(input: ActivityInput): Promise<boolean> {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const hdrs = await headers();
  const ip =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    hdrs.get("x-real-ip") ??
    null;
  const user_agent = hdrs.get("user-agent") ?? null;

  const { error } = await supabase.from("admin_activity_log").insert({
    admin_id: input.admin.id,
    admin_email: input.admin.email,
    action: input.action,
    entity_type: input.entity_type ?? null,
    entity_id: input.entity_id ?? null,
    entity_name: input.entity_name ?? null,
    changes: input.changes ?? null,
    ip_address: ip,
    user_agent,
  });

  if (error) {
    console.error("[logActivity] insert failed:", error);
    return false;
  }
  return true;
}

const ACTION_BN: Record<ActivityAction, string> = {
  create: "যোগ করেছেন",
  update: "সম্পাদনা করেছেন",
  delete: "ডিলিট করেছেন",
  verify: "যাচাই করেছেন",
  unverify: "যাচাই বাতিল করেছেন",
  activate: "সক্রিয় করেছেন",
  deactivate: "নিষ্ক্রিয় করেছেন",
  invite: "আমন্ত্রণ করেছেন",
  cancel_invite: "আমন্ত্রণ বাতিল করেছেন",
  role_change: "ভূমিকা পরিবর্তন করেছেন",
  report_resolve: "রিপোর্ট সমাধান করেছেন",
  report_verify: "রিপোর্ট যাচাই করেছেন",
  report_reject: "রিপোর্ট বাতিল করেছেন",
  login: "লগইন করেছেন",
};

export function actionLabelBn(action: string): string {
  return ACTION_BN[action as ActivityAction] ?? action;
}
