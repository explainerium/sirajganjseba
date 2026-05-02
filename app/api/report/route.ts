import { cookies, headers } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";

const VALID_ENTITY = [
  "doctor",
  "hospital",
  "gov_office",
  "utility",
  "ambulance",
  "blood_bank",
  "emergency",
] as const;
const VALID_ISSUE = [
  "wrong_phone",
  "wrong_address",
  "doctor_moved",
  "closed_permanently",
  "wrong_hours",
  "wrong_fee",
  "other",
] as const;

// Very small in-memory rate limiter. Resets on server restart.
// Caps: 5 reports per IP per rolling hour.
const RATE_WINDOW_MS = 60 * 60 * 1000;
const RATE_LIMIT = 5;
const recent = new Map<string, number[]>();

function checkRateLimit(ip: string): { ok: boolean; retryAfter?: number } {
  const now = Date.now();
  const list = (recent.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (list.length >= RATE_LIMIT) {
    const oldest = list[0];
    return { ok: false, retryAfter: RATE_WINDOW_MS - (now - oldest) };
  }
  list.push(now);
  recent.set(ip, list);
  return { ok: true };
}

function isUuid(v: unknown): v is string {
  return (
    typeof v === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
  );
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  // Honeypot — if bots filled this, silently ack.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json({ ok: true, id: "honeypot" });
  }

  const entity_type = body.entity_type;
  const entity_id = body.entity_id;
  const issue_type = body.issue_type;

  if (!VALID_ENTITY.includes(entity_type)) {
    return NextResponse.json({ error: "Invalid entity type" }, { status: 400 });
  }
  if (!isUuid(entity_id)) {
    return NextResponse.json({ error: "Invalid entity id" }, { status: 400 });
  }
  if (!VALID_ISSUE.includes(issue_type)) {
    return NextResponse.json({ error: "Invalid issue type" }, { status: 400 });
  }

  const description =
    typeof body.description === "string" && body.description.trim()
      ? body.description.trim().slice(0, 500)
      : null;
  const correct_info =
    typeof body.correct_info === "string" && body.correct_info.trim()
      ? body.correct_info.trim().slice(0, 500)
      : null;
  const reporter_phone =
    typeof body.reporter_phone === "string" && body.reporter_phone.trim()
      ? body.reporter_phone.trim().slice(0, 30)
      : null;
  const reporter_name =
    typeof body.reporter_name === "string" && body.reporter_name.trim()
      ? body.reporter_name.trim().slice(0, 100)
      : null;

  const hdrs = await headers();
  const ip =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    hdrs.get("x-real-ip") ??
    "unknown";
  const user_agent = hdrs.get("user-agent") ?? null;

  const rate = checkRateLimit(ip);
  if (!rate.ok) {
    return NextResponse.json(
      {
        error: "অনেকগুলো রিপোর্ট পাঠানো হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।",
        retryAfterMs: rate.retryAfter,
      },
      { status: 429 },
    );
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data, error } = await supabase
    .from("user_reports")
    .insert({
      entity_type,
      entity_id,
      issue_type,
      description,
      correct_info,
      reporter_phone,
      reporter_name,
      ip_address: ip !== "unknown" ? ip : null,
      user_agent,
    })
    .select("id")
    .single();

  if (error) {
    console.error("[report POST] insert error:", error);
    return NextResponse.json(
      { error: "রিপোর্ট সংরক্ষণ করা যায়নি" },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, id: data.id });
}
