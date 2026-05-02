import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { getAdminUser } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { hasPermission } from "@/lib/permissions";
import { AdminProvider } from "@/app/admin/providers";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function AdminProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await getAdminUser();
  if (!admin) {
    redirect("/admin/login");
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // Fire-and-forget last-login stamp (own-row RLS allows it).
  void supabase
    .from("admin_users")
    .update({ last_login: new Date().toISOString() })
    .eq("id", admin.id)
    .then(({ error }) => {
      if (error) console.error("[admin layout] last_login update failed:", error);
    });

  let pendingReports = 0;
  if (hasPermission(admin.role, "reports.view")) {
    const { count } = await supabase
      .from("user_reports")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending");
    pendingReports = count ?? 0;
  }

  return (
    <AdminProvider
      value={{
        id: admin.id,
        email: admin.email,
        full_name: admin.full_name,
        role: admin.role,
      }}
    >
      <AdminShell
        admin={{
          id: admin.id,
          email: admin.email,
          full_name: admin.full_name,
          role: admin.role,
        }}
        pendingReports={pendingReports}
      >
        {children}
      </AdminShell>
    </AdminProvider>
  );
}
