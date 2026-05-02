"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ReportProgress } from "@/components/report/ReportProgress";
import {
  ReportTypeSelector,
  type ReportEntity,
} from "@/components/report/ReportTypeSelector";
import { EntitySearch, type EntityHit } from "@/components/report/EntitySearch";
import { IssueForm } from "@/components/report/IssueForm";
import { ReportSuccess } from "@/components/report/ReportSuccess";

const VALID_TYPES: ReportEntity[] = [
  "doctor",
  "hospital",
  "gov_office",
  "emergency",
  "utility",
  "ambulance",
  "blood_bank",
];

function isValidType(v: string | null): v is ReportEntity {
  return !!v && VALID_TYPES.includes(v as ReportEntity);
}

export default function ReportPage() {
  const searchParams = useSearchParams();
  const urlType = searchParams.get("type");
  const urlId = searchParams.get("id");
  const urlName = searchParams.get("name");

  const preFilled =
    isValidType(urlType) &&
    !!urlId &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(urlId);

  const [type, setType] = useState<ReportEntity | null>(
    preFilled ? (urlType as ReportEntity) : null,
  );
  const [hit, setHit] = useState<EntityHit | null>(
    preFilled
      ? { id: urlId!, name: urlName ? decodeURIComponent(urlName) : "নির্বাচিত", sublabel: null }
      : null,
  );
  const [succeeded, setSucceeded] = useState<string | null>(null);

  // Reset flow (also called by Success "আরেকটি রিপোর্ট করুন")
  function reset() {
    setSucceeded(null);
    if (preFilled) {
      // If URL is pre-filled, stay pre-filled on reset (common pattern: user wants to re-report)
      setType(urlType as ReportEntity);
      setHit({
        id: urlId!,
        name: urlName ? decodeURIComponent(urlName) : "নির্বাচিত",
        sublabel: null,
      });
    } else {
      setType(null);
      setHit(null);
    }
  }

  // Scroll to top on step change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [type, hit, succeeded]);

  const currentStep: 1 | 2 | 3 = succeeded
    ? 3
    : !type
      ? 1
      : !hit
        ? 2
        : 3;

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <div className="text-center mb-8">
        <div className="text-4xl" aria-hidden="true">
          📝
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-ink mt-2">
          তথ্য সংশোধনের রিপোর্ট
        </h1>
        <p className="mt-2 text-ink-muted max-w-md mx-auto">
          আপনার সাহায্যেই আমাদের তথ্য আরও নির্ভুল হয়। ধন্যবাদ।
        </p>
      </div>

      {!succeeded ? <ReportProgress current={currentStep} /> : null}

      {succeeded ? (
        <ReportSuccess onNew={reset} />
      ) : !type ? (
        <ReportTypeSelector onSelect={setType} />
      ) : !hit ? (
        <EntitySearch
          entityType={type}
          onBack={() => setType(null)}
          onSelect={(h) => setHit(h)}
        />
      ) : (
        <IssueForm
          entityType={type}
          entityId={hit.id}
          entityName={hit.name}
          entitySub={hit.sublabel}
          onChange={preFilled ? undefined : () => setHit(null)}
          onSubmitted={(id) => setSucceeded(id)}
        />
      )}

      {!succeeded ? (
        <p className="mt-10 text-center text-xs text-ink-subtle">
          সমস্যা হলে{" "}
          <Link href="/contact" className="text-primary hover:underline">
            আমাদের সাথে যোগাযোগ
          </Link>{" "}
          করুন।
        </p>
      ) : null}
    </div>
  );
}
