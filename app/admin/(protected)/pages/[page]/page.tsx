import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requirePermission } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import {
  PageSectionsEditor,
  type SectionDTO,
} from "@/components/admin/PageSectionsEditor";

type Params = { params: Promise<{ page: string }> };

const PAGE_LABELS: Record<string, string> = {
  homepage: "হোমপেজ",
};

export const dynamic = "force-dynamic";

export default async function EditPageSections({ params }: Params) {
  await requirePermission("pages.manage");
  const { page } = await params;

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data } = await supabase
    .from("page_sections")
    .select(
      "id, page_key, section_key, section_label_bn, section_label_en, is_visible, display_order",
    )
    .eq("page_key", page)
    .order("display_order", { ascending: true })
    .returns<SectionDTO[]>();

  if (!data || data.length === 0) notFound();

  return (
    <div className="px-4 md:px-8 py-6">
      <div className="mb-6">
        <Link
          href="/admin/pages"
          className="inline-flex items-center gap-1 text-sm text-ink-muted hover:text-primary mb-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          সব পেজ
        </Link>
        <h1 className="font-display text-3xl font-bold text-ink">
          {PAGE_LABELS[page] ?? page} — সেকশন
        </h1>
        <p className="mt-1 text-ink-muted text-sm">
          সেকশনের ক্রম এবং দৃশ্যমানতা সংশোধন করুন।
        </p>
      </div>
      <PageSectionsEditor pageKey={page} initialSections={data} />
    </div>
  );
}
