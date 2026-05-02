import type { MetadataRoute } from "next";
import { createPublicClient } from "@/utils/supabase/public";
import { SITE_URL } from "@/lib/constants";

const STATIC: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}> = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },
  { path: "/doctors", priority: 0.9, changeFrequency: "daily" },
  { path: "/hospitals", priority: 0.9, changeFrequency: "weekly" },
  { path: "/gov-offices", priority: 0.9, changeFrequency: "weekly" },
  { path: "/emergency", priority: 0.9, changeFrequency: "monthly" },
  { path: "/utilities", priority: 0.9, changeFrequency: "weekly" },
  { path: "/ambulance", priority: 0.9, changeFrequency: "weekly" },
  { path: "/blood-banks", priority: 0.9, changeFrequency: "weekly" },
  { path: "/search", priority: 0.5, changeFrequency: "monthly" },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" },
  { path: "/report", priority: 0.6, changeFrequency: "monthly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient();
  const now = new Date();

  const [
    specialties,
    categories,
    doctors,
    hospitals,
    offices,
    utilities,
    ambulances,
    bloodBanks,
  ] = await Promise.all([
    supabase.from("specialties").select("slug"),
    supabase.from("office_categories").select("slug"),
    supabase
      .from("doctors")
      .select("slug, updated_at")
      .eq("status", "active"),
    supabase
      .from("hospitals")
      .select("slug, updated_at")
      .eq("status", "active"),
    supabase
      .from("government_offices")
      .select("slug, updated_at")
      .eq("status", "active"),
    supabase
      .from("utility_services")
      .select("slug, updated_at")
      .eq("status", "active"),
    supabase
      .from("ambulance_services")
      .select("slug, updated_at")
      .eq("status", "active"),
    supabase
      .from("blood_banks")
      .select("slug, updated_at")
      .eq("status", "active"),
  ]);

  const staticEntries: MetadataRoute.Sitemap = STATIC.map((s) => ({
    url: `${SITE_URL}${s.path}`,
    lastModified: now,
    changeFrequency: s.changeFrequency,
    priority: s.priority,
  }));

  const specialtyEntries: MetadataRoute.Sitemap = (specialties.data ?? []).map(
    (s) => ({
      url: `${SITE_URL}/doctors/specialty/${s.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }),
  );

  const categoryEntries: MetadataRoute.Sitemap = (categories.data ?? []).map(
    (c) => ({
      url: `${SITE_URL}/gov-offices/category/${c.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    }),
  );

  const doctorEntries: MetadataRoute.Sitemap = (doctors.data ?? []).map(
    (d) => ({
      url: `${SITE_URL}/doctors/${d.slug}`,
      lastModified: new Date((d as { updated_at: string }).updated_at),
      changeFrequency: "monthly",
      priority: 0.6,
    }),
  );

  const hospitalEntries: MetadataRoute.Sitemap = (hospitals.data ?? []).map(
    (h) => ({
      url: `${SITE_URL}/hospitals/${h.slug}`,
      lastModified: new Date((h as { updated_at: string }).updated_at),
      changeFrequency: "monthly",
      priority: 0.6,
    }),
  );

  const officeEntries: MetadataRoute.Sitemap = (offices.data ?? []).map(
    (o) => ({
      url: `${SITE_URL}/gov-offices/${o.slug}`,
      lastModified: new Date((o as { updated_at: string }).updated_at),
      changeFrequency: "monthly",
      priority: 0.6,
    }),
  );

  const utilityEntries: MetadataRoute.Sitemap = (utilities.data ?? []).map(
    (u) => ({
      url: `${SITE_URL}/utilities/${u.slug}`,
      lastModified: new Date((u as { updated_at: string }).updated_at),
      changeFrequency: "monthly",
      priority: 0.6,
    }),
  );

  const ambulanceEntries: MetadataRoute.Sitemap = (ambulances.data ?? []).map(
    (a) => ({
      url: `${SITE_URL}/ambulance/${a.slug}`,
      lastModified: new Date((a as { updated_at: string }).updated_at),
      changeFrequency: "monthly",
      priority: 0.6,
    }),
  );

  const bloodBankEntries: MetadataRoute.Sitemap = (bloodBanks.data ?? []).map(
    (b) => ({
      url: `${SITE_URL}/blood-banks/${b.slug}`,
      lastModified: new Date((b as { updated_at: string }).updated_at),
      changeFrequency: "monthly",
      priority: 0.6,
    }),
  );

  return [
    ...staticEntries,
    ...specialtyEntries,
    ...categoryEntries,
    ...doctorEntries,
    ...hospitalEntries,
    ...officeEntries,
    ...utilityEntries,
    ...ambulanceEntries,
    ...bloodBankEntries,
  ];
}
