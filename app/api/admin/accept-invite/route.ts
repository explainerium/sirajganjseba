import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : "";
  const full_name =
    typeof body?.full_name === "string" && body.full_name.trim()
      ? body.full_name.trim()
      : null;
  const phone =
    typeof body?.phone === "string" && body.phone.trim()
      ? body.phone.trim()
      : null;

  if (!token) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  // Postgres SECURITY DEFINER function handles all validation + insertion
  const { data, error } = await supabase.rpc("accept_admin_invitation", {
    p_token: token,
    p_full_name: full_name,
    p_phone: phone,
  });

  if (error) {
    console.error("[accept-invite] RPC error:", error);
    return NextResponse.json(
      { error: error.message ?? "Could not accept invitation" },
      { status: 400 },
    );
  }

  return NextResponse.json({ ok: true, admin: data });
}
