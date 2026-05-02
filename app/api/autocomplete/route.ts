import { NextResponse, type NextRequest } from "next/server";
import { createPublicClient } from "@/utils/supabase/public";

export type SearchType =
  | "all"
  | "doctor"
  | "specialty"
  | "hospital"
  | "gov"
  | "utility"
  | "ambulance"
  | "blood_bank"
  | "emergency";

export type Suggestion = {
  id: string;
  type: SearchType;
  icon: string;
  label: string;
  sublabel?: string;
  href: string;
};

const TYPE_ICON: Record<Exclude<SearchType, "all">, string> = {
  doctor: "👨‍⚕️",
  specialty: "🩺",
  hospital: "🏥",
  gov: "🏛️",
  utility: "⚡",
  ambulance: "🚑",
  blood_bank: "🩸",
  emergency: "🚨",
};

const AMBULANCE_TYPE_BN: Record<string, string> = {
  government: "সরকারি",
  private: "বেসরকারি",
  hospital_affiliated: "হাসপাতাল ভিত্তিক",
  ngo: "এনজিও",
};

const BLOOD_BANK_TYPE_BN: Record<string, string> = {
  government: "সরকারি",
  private: "বেসরকারি",
  hospital_affiliated: "হাসপাতাল ভিত্তিক",
  ngo: "এনজিও",
  voluntary_org: "স্বেচ্ছাসেবী সংগঠন",
};

const UTILITY_SUBLABEL: Record<string, string> = {
  electricity: "বিদ্যুৎ",
  water: "পানি",
  gas: "গ্যাস",
  internet: "ইন্টারনেট",
};

const UTILITY_ICON: Record<string, string> = {
  electricity: "⚡",
  water: "💧",
  gas: "🔥",
  internet: "📡",
};

const HOSPITAL_TYPE_BN: Record<string, string> = {
  government: "সরকারি",
  private: "বেসরকারি",
  ngo: "এনজিও",
  specialized: "বিশেষায়িত",
  clinic: "ক্লিনিক",
  diagnostic: "ডায়াগনস্টিক",
};

// Escape Postgres ILIKE wildcards so user-typed `%`, `_`, `\` are matched
// literally instead of acting as wildcards. Cap length to bound query cost.
function sanitizeQuery(raw: string): string {
  return raw
    .trim()
    .slice(0, 100)
    .replace(/[\\%_]/g, (c) => `\\${c}`);
}

export async function GET(req: NextRequest) {
  const raw = (req.nextUrl.searchParams.get("q") ?? "").trim();
  const type = (req.nextUrl.searchParams.get("type") ?? "all") as SearchType;

  const q = sanitizeQuery(raw);
  if (q.length < 2) {
    return NextResponse.json([], {
      headers: { "Cache-Control": "public, s-maxage=60" },
    });
  }

  const supabase = createPublicClient();
  const pattern = `%${q}%`;
  const suggestions: Suggestion[] = [];

  if (type === "all" || type === "doctor") {
    const limit = type === "all" ? 3 : 8;
    const { data } = await supabase
      .from("doctors")
      .select("id, slug, name_bn, name_en, designation")
      .eq("status", "active")
      .or(`name_bn.ilike.${pattern},name_en.ilike.${pattern}`)
      .limit(limit);
    (data ?? []).forEach((d) => {
      suggestions.push({
        id: `doctor:${d.id}`,
        type: "doctor",
        icon: TYPE_ICON.doctor,
        label: d.name_bn ?? d.name_en,
        sublabel: d.designation ?? undefined,
        href: `/doctors/${d.slug}`,
      });
    });
  }

  if (type === "all" || type === "specialty") {
    const limit = type === "all" ? 2 : 8;
    const { data } = await supabase
      .from("specialties")
      .select("id, slug, name_bn, name_en, icon")
      .or(`name_bn.ilike.${pattern},name_en.ilike.${pattern}`)
      .limit(limit);
    (data ?? []).forEach((s) => {
      suggestions.push({
        id: `specialty:${s.id}`,
        type: "specialty",
        icon: s.icon ?? TYPE_ICON.specialty,
        label: s.name_bn,
        sublabel: "বিশেষত্ব",
        href: `/doctors?specialty=${encodeURIComponent(s.slug)}`,
      });
    });
  }

  if (type === "all" || type === "hospital") {
    const limit = type === "all" ? 2 : 8;
    const { data } = await supabase
      .from("hospitals")
      .select("id, slug, name_bn, name_en, type")
      .eq("status", "active")
      .or(`name_bn.ilike.${pattern},name_en.ilike.${pattern}`)
      .limit(limit);
    (data ?? []).forEach((h) => {
      suggestions.push({
        id: `hospital:${h.id}`,
        type: "hospital",
        icon: TYPE_ICON.hospital,
        label: h.name_bn ?? h.name_en,
        sublabel: h.type ? HOSPITAL_TYPE_BN[h.type] ?? h.type : undefined,
        href: `/hospitals/${h.slug}`,
      });
    });
  }

  if (type === "all" || type === "gov") {
    const limit = type === "all" ? 2 : 8;
    const { data } = await supabase
      .from("government_offices")
      .select(
        `id, slug, name_bn, name_en,
         category:office_categories!government_offices_category_id_fkey(name_bn)`,
      )
      .eq("status", "active")
      .or(`name_bn.ilike.${pattern},name_en.ilike.${pattern}`)
      .limit(limit);
    (data ?? []).forEach((o) => {
      const cat = (o as unknown as { category: { name_bn: string } | null })
        .category;
      suggestions.push({
        id: `gov:${o.id}`,
        type: "gov",
        icon: TYPE_ICON.gov,
        label: o.name_bn ?? o.name_en,
        sublabel: cat?.name_bn ?? undefined,
        href: `/gov-offices/${o.slug}`,
      });
    });
  }

  if (type === "all" || type === "utility") {
    const limit = type === "all" ? 2 : 8;
    const { data } = await supabase
      .from("utility_services")
      .select("id, slug, name_bn, name_en, service_type, hotline")
      .eq("status", "active")
      .or(`name_bn.ilike.${pattern},name_en.ilike.${pattern}`)
      .limit(limit);
    (data ?? []).forEach((u) => {
      suggestions.push({
        id: `utility:${u.id}`,
        type: "utility",
        icon: UTILITY_ICON[u.service_type as string] ?? TYPE_ICON.utility,
        label: u.name_bn ?? u.name_en,
        sublabel:
          UTILITY_SUBLABEL[u.service_type as string] ??
          (u.hotline as string | null) ??
          undefined,
        href: `/utilities/${u.slug}`,
      });
    });
  }

  if (type === "all" || type === "ambulance") {
    const limit = type === "all" ? 2 : 8;
    const { data } = await supabase
      .from("ambulance_services")
      .select("id, slug, name_bn, name_en, service_type, primary_phone")
      .eq("status", "active")
      .or(`name_bn.ilike.${pattern},name_en.ilike.${pattern}`)
      .limit(limit);
    (data ?? []).forEach((a) => {
      suggestions.push({
        id: `ambulance:${a.id}`,
        type: "ambulance",
        icon: TYPE_ICON.ambulance,
        label: a.name_bn ?? a.name_en,
        sublabel:
          AMBULANCE_TYPE_BN[a.service_type as string] ??
          (a.primary_phone as string | null) ??
          undefined,
        href: `/ambulance/${a.slug}`,
      });
    });
  }

  if (type === "all" || type === "blood_bank") {
    const limit = type === "all" ? 2 : 8;
    const { data } = await supabase
      .from("blood_banks")
      .select("id, slug, name_bn, name_en, bank_type, phone")
      .eq("status", "active")
      .or(`name_bn.ilike.${pattern},name_en.ilike.${pattern}`)
      .limit(limit);
    (data ?? []).forEach((b) => {
      suggestions.push({
        id: `blood_bank:${b.id}`,
        type: "blood_bank",
        icon: TYPE_ICON.blood_bank,
        label: b.name_bn ?? b.name_en,
        sublabel:
          (b.bank_type
            ? BLOOD_BANK_TYPE_BN[b.bank_type as string] ?? undefined
            : undefined) ?? (b.phone as string | null) ?? undefined,
        href: `/blood-banks/${b.slug}`,
      });
    });
  }

  if (type === "all" || type === "emergency") {
    const limit = type === "all" ? 2 : 8;
    const { data } = await supabase
      .from("emergency_contacts")
      .select("id, name_bn, name_en, phone")
      .eq("status", "active")
      .or(`name_bn.ilike.${pattern},name_en.ilike.${pattern}`)
      .limit(limit);
    (data ?? []).forEach((e) => {
      suggestions.push({
        id: `emergency:${e.id}`,
        type: "emergency",
        icon: TYPE_ICON.emergency,
        label: e.name_bn ?? e.name_en,
        sublabel: e.phone,
        href: "/emergency",
      });
    });
  }

  return NextResponse.json(suggestions, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
  });
}
