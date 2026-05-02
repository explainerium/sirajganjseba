import { getAdminUser } from "@/lib/admin-auth";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { redirect } from "next/navigation";

export default async function SettingsPage() {
  const admin = await getAdminUser();
  if (!admin) redirect("/admin/login");

  return (
    <SettingsForm
      email={admin.email}
      full_name={admin.full_name}
      phone={admin.phone}
      role={admin.role}
      last_login={admin.last_login}
      created_at={admin.created_at}
    />
  );
}
