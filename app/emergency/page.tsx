import type { Metadata } from "next";
import { createPublicClient } from "@/utils/supabase/public";
import { EmergencyCallCard } from "@/components/emergency/EmergencyCallCard";
import type { EmergencyContact } from "@/types/database";

export const metadata: Metadata = {
  title: "জরুরি নম্বরসমূহ",
  description:
    "বাংলাদেশের জাতীয় জরুরি নম্বর ও সিরাজগঞ্জের জরুরি যোগাযোগ — পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স, শিশু সহায়তা এবং আরও। সরাসরি ট্যাপ করে কল করুন।",
  alternates: { canonical: "/emergency" },
  openGraph: {
    title: "জরুরি নম্বরসমূহ | সিরাজগঞ্জ সেবা",
    description:
      "বাংলাদেশের ১৫টি জাতীয় জরুরি নম্বর — ৯৯৯, ৩৩৩, ১০২, ১৯৯, ১০৯ ইত্যাদি।",
    url: "/emergency",
    type: "website",
  },
};

export default async function EmergencyPage() {
  const supabase = createPublicClient();

  const { data: contacts } = await supabase
    .from("emergency_contacts")
    .select(
      "id, service_type, name_en, name_bn, phone, alternate_phone, coverage_area_bn, available_24_7, is_national, sort_order",
    )
    .eq("status", "active")
    .order("sort_order", { ascending: true })
    .returns<EmergencyContact[]>();

  const national = (contacts ?? []).filter((c) => c.is_national);
  const local = (contacts ?? []).filter((c) => !c.is_national);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
      <header className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink">
          জরুরি নম্বরসমূহ
        </h1>
        <p className="mt-2 text-ink-muted">
          সরাসরি ট্যাপ করে কল করুন। জরুরি প্রয়োজনে ৯৯৯ এ কল করুন।
        </p>
      </header>

      {national.length > 0 ? (
        <section className="mb-12">
          <h2 className="font-display text-2xl font-bold text-ink mb-4">
            জাতীয় জরুরি নম্বর
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {national.map((c) => (
              <EmergencyCallCard key={c.id} contact={c} />
            ))}
          </div>
        </section>
      ) : null}

      {local.length > 0 ? (
        <section>
          <h2 className="font-display text-2xl font-bold text-ink mb-4">
            স্থানীয় জরুরি নম্বর
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {local.map((c) => (
              <EmergencyCallCard key={c.id} contact={c} />
            ))}
          </div>
        </section>
      ) : null}

      {(contacts ?? []).length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl p-10 text-center">
          <p className="text-lg text-ink-muted">
            এই মুহূর্তে কোন জরুরি নম্বর তালিকায় নেই।
          </p>
        </div>
      ) : null}
    </div>
  );
}
