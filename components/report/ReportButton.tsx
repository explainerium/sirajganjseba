import Link from "next/link";
import { AlertTriangle } from "lucide-react";

type Props = {
  entityType:
    | "doctor"
    | "hospital"
    | "gov_office"
    | "utility"
    | "emergency"
    | "ambulance"
    | "blood_bank";
  entityId: string;
  entityName: string;
  className?: string;
};

export function ReportButton({
  entityType,
  entityId,
  entityName,
  className = "",
}: Props) {
  const href = `/report?type=${entityType}&id=${entityId}&name=${encodeURIComponent(entityName)}`;
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 bg-emergency text-white font-semibold px-5 py-3 min-h-[48px] rounded-xl hover:brightness-110 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emergency focus-visible:ring-offset-2 ${className}`}
    >
      <AlertTriangle className="h-4 w-4" aria-hidden="true" />
      এই তথ্যে ভুল? রিপোর্ট করুন
    </Link>
  );
}
