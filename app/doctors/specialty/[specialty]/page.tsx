import { redirect } from "next/navigation";

export default async function SpecialtyPage({
  params,
}: {
  params: Promise<{ specialty: string }>;
}) {
  const { specialty } = await params;
  redirect(`/doctors?specialty=${encodeURIComponent(specialty)}`);
}
