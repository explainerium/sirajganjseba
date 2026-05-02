import { cookies } from "next/headers";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { TeamView } from "@/components/admin/TeamView";
import { type AdminRole } from "@/lib/permissions";

type AdminRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: AdminRole;
  is_active: boolean;
  invited_by: string | null;
  created_at: string;
  last_login: string | null;
};

type InvitationRow = {
  id: string;
  email: string;
  role: AdminRole;
  invited_by: string;
  expires_at: string;
  invitation_token: string;
  created_at: string;
  accepted_at: string | null;
};

export default async function TeamPage() {
  await requirePermission("admins.view");

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [adminsRes, invitesRes] = await Promise.all([
    supabase
      .from("admin_users")
      .select(
        "id, email, full_name, role, is_active, invited_by, created_at, last_login",
      )
      .order("created_at", { ascending: true })
      .returns<AdminRow[]>(),
    supabase
      .from("admin_invitations")
      .select(
        "id, email, role, invited_by, expires_at, invitation_token, created_at, accepted_at",
      )
      .is("accepted_at", null)
      .gte("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .returns<InvitationRow[]>(),
  ]);

  const admins = adminsRes.data ?? [];
  const invitations = invitesRes.data ?? [];

  // Resolve invited_by → email (single query map)
  const inviterIds = new Set<string>();
  admins.forEach((a) => a.invited_by && inviterIds.add(a.invited_by));
  invitations.forEach((i) => i.invited_by && inviterIds.add(i.invited_by));
  const { data: inviters } =
    inviterIds.size > 0
      ? await supabase
          .from("admin_users")
          .select("id, email")
          .in("id", Array.from(inviterIds))
      : { data: [] };
  const inviterMap = new Map(
    (inviters ?? []).map((u) => [u.id, u.email as string]),
  );

  return (
    <TeamView
      admins={admins.map((a) => ({
        id: a.id,
        email: a.email,
        full_name: a.full_name,
        role: a.role,
        is_active: a.is_active,
        invited_by_email: a.invited_by
          ? (inviterMap.get(a.invited_by) ?? null)
          : null,
        created_at: a.created_at,
        last_login: a.last_login,
      }))}
      invitations={invitations.map((i) => ({
        id: i.id,
        email: i.email,
        role: i.role,
        invited_by_email: inviterMap.get(i.invited_by) ?? null,
        expires_at: i.expires_at,
        invitation_token: i.invitation_token,
        created_at: i.created_at,
      }))}
    />
  );
}
