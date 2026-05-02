import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const token_hash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const next = url.searchParams.get("next") ?? "/admin";
  const redirectTo = new URL(next, url.origin);

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  // PKCE flow (signInWithOtp with emailRedirectTo) arrives with ?code=
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("[auth/callback] exchangeCodeForSession failed:", error);
      return NextResponse.redirect(
        new URL("/admin/login?error=auth", url.origin),
      );
    }
    return NextResponse.redirect(redirectTo);
  }

  // Token-hash flow (older magic-link emails)
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type: type as "magiclink" | "email" | "signup" | "recovery",
    });
    if (error) {
      console.error("[auth/callback] verifyOtp failed:", error);
      return NextResponse.redirect(
        new URL("/admin/login?error=auth", url.origin),
      );
    }
    return NextResponse.redirect(redirectTo);
  }

  return NextResponse.redirect(
    new URL("/admin/login?error=auth", url.origin),
  );
}
