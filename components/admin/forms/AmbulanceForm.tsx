"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import {
  FormActions,
  FormSection,
  SelectField,
  TextField,
  TextareaField,
  slugify,
} from "@/components/admin/forms/FormPrimitives";
import { PermissionGate } from "@/components/admin/PermissionGate";
import {
  AMBULANCE_CATEGORIES,
  AMBULANCE_SERVICE_TYPES,
  ambulanceCategoryBn,
  ambulanceServiceBn,
} from "@/lib/format";

export type AmbulanceFormInitial = {
  id?: string;
  slug?: string;
  name_en?: string;
  name_bn?: string;
  service_type?: string;
  ambulance_category?: string | null;
  primary_phone?: string;
  alternate_phone?: string;
  whatsapp?: string;
  affiliated_hospital_name?: string;
  base_address_en?: string;
  base_address_bn?: string;
  upazila_id?: number | null;
  coverage_area_bn?: string;
  available_24_7?: boolean;
  price_range_min?: number | null;
  price_range_max?: number | null;
  price_note_bn?: string;
  has_oxygen?: boolean;
  has_ventilator?: boolean;
  has_defibrillator?: boolean;
  has_ac?: boolean;
  has_freezing?: boolean;
  trained_staff?: boolean;
  response_time_minutes?: number | null;
  covers_long_distance?: boolean;
  is_verified?: boolean;
  status?: string;
};

type Props = {
  mode: "create" | "edit";
  initial?: AmbulanceFormInitial;
  upazilas: Array<{ id: number; name_bn: string }>;
};

export function AmbulanceForm({ mode, initial = {}, upazilas }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [nameEn, setNameEn] = useState(initial.name_en ?? "");
  const [nameBn, setNameBn] = useState(initial.name_bn ?? "");
  const [slug, setSlug] = useState(initial.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [serviceType, setServiceType] = useState(
    initial.service_type ?? "private",
  );
  const [category, setCategory] = useState<string>(
    initial.ambulance_category ?? "basic",
  );
  const [primaryPhone, setPrimaryPhone] = useState(initial.primary_phone ?? "");
  const [altPhone, setAltPhone] = useState(initial.alternate_phone ?? "");
  const [whatsapp, setWhatsapp] = useState(initial.whatsapp ?? "");
  const [affiliated, setAffiliated] = useState(
    initial.affiliated_hospital_name ?? "",
  );
  const [addressEn, setAddressEn] = useState(initial.base_address_en ?? "");
  const [addressBn, setAddressBn] = useState(initial.base_address_bn ?? "");
  const [upazilaId, setUpazilaId] = useState<string>(
    initial.upazila_id?.toString() ?? "",
  );
  const [coverage, setCoverage] = useState(initial.coverage_area_bn ?? "");
  const [open24, setOpen24] = useState(initial.available_24_7 ?? true);
  const [priceMin, setPriceMin] = useState<string>(
    initial.price_range_min?.toString() ?? "",
  );
  const [priceMax, setPriceMax] = useState<string>(
    initial.price_range_max?.toString() ?? "",
  );
  const [priceNote, setPriceNote] = useState(initial.price_note_bn ?? "");
  const [oxygen, setOxygen] = useState(initial.has_oxygen ?? false);
  const [ventilator, setVentilator] = useState(initial.has_ventilator ?? false);
  const [defib, setDefib] = useState(initial.has_defibrillator ?? false);
  const [ac, setAc] = useState(initial.has_ac ?? false);
  const [freezing, setFreezing] = useState(initial.has_freezing ?? false);
  const [trained, setTrained] = useState(initial.trained_staff ?? true);
  const [responseTime, setResponseTime] = useState<string>(
    initial.response_time_minutes?.toString() ?? "",
  );
  const [longDistance, setLongDistance] = useState(
    initial.covers_long_distance ?? false,
  );
  const [status, setStatus] = useState(initial.status ?? "active");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const payload = {
      name_en: nameEn.trim(),
      name_bn: nameBn.trim() || null,
      slug: (slug.trim() || slugify(nameEn)).toLowerCase(),
      service_type: serviceType,
      ambulance_category: category || null,
      primary_phone: primaryPhone.trim(),
      alternate_phone: altPhone.trim() || null,
      whatsapp: whatsapp.trim() || null,
      affiliated_hospital_name: affiliated.trim() || null,
      base_address_en: addressEn.trim() || null,
      base_address_bn: addressBn.trim() || null,
      upazila_id: upazilaId ? Number(upazilaId) : null,
      coverage_area_bn: coverage.trim() || null,
      available_24_7: open24,
      price_range_min: priceMin ? Number(priceMin) : null,
      price_range_max: priceMax ? Number(priceMax) : null,
      price_note_bn: priceNote.trim() || null,
      has_oxygen: oxygen,
      has_ventilator: ventilator,
      has_defibrillator: defib,
      has_ac: ac,
      has_freezing: freezing,
      trained_staff: trained,
      response_time_minutes: responseTime ? Number(responseTime) : null,
      covers_long_distance: longDistance,
      status,
    };

    const res =
      mode === "create"
        ? await fetch("/api/admin/ambulance", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/admin/ambulance/${initial.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });

    const body = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setError(body?.error ?? "সংরক্ষণ করা যায়নি");
      return;
    }
    startTransition(() => {
      router.push("/admin/ambulance");
      router.refresh();
    });
  }

  async function verify() {
    if (!initial.id) return;
    const res = await fetch(`/api/admin/ambulance/${initial.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_verified: true }),
    });
    if (res.ok) startTransition(() => router.refresh());
  }

  async function deleteAmbulance() {
    if (!initial.id) return;
    if (!confirm("এই অ্যাম্বুলেন্স সেবা ডিলিট করবেন?")) return;
    const res = await fetch(`/api/admin/ambulance/${initial.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      startTransition(() => {
        router.push("/admin/ambulance");
        router.refresh();
      });
    } else {
      const b = await res.json().catch(() => ({}));
      alert(b?.error ?? "ডিলিট করা যায়নি");
    }
  }

  return (
    <form onSubmit={onSubmit} className="px-4 md:px-8 py-6 space-y-5">
      <FormSection title="মূল তথ্য">
        <TextField
          label="নাম (English)"
          required
          value={nameEn}
          onChange={(e) => {
            setNameEn(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
        />
        <TextField
          label="নাম (বাংলা)"
          required
          value={nameBn}
          onChange={(e) => setNameBn(e.target.value)}
        />
        <TextField
          label="Slug"
          required
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            setSlugTouched(true);
          }}
        />
        <SelectField
          label="ধরন"
          required
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
        >
          {AMBULANCE_SERVICE_TYPES.map((t) => (
            <option key={t} value={t}>
              {ambulanceServiceBn(t)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="ক্যাটাগরি"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">— বেছে নিন —</option>
          {AMBULANCE_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {ambulanceCategoryBn(c)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="স্ট্যাটাস"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="active">সক্রিয়</option>
          <option value="inactive">নিষ্ক্রিয়</option>
          <option value="pending_review">পর্যালোচনাধীন</option>
          <option value="flagged">ফ্ল্যাগড</option>
        </SelectField>
      </FormSection>

      <FormSection title="যোগাযোগ">
        <TextField
          label="প্রধান ফোন"
          required
          value={primaryPhone}
          onChange={(e) => setPrimaryPhone(e.target.value)}
        />
        <TextField
          label="বিকল্প ফোন"
          value={altPhone}
          onChange={(e) => setAltPhone(e.target.value)}
        />
        <TextField
          label="হোয়াটসঅ্যাপ"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
        />
        <TextField
          label="সংযুক্ত হাসপাতাল (নাম)"
          value={affiliated}
          onChange={(e) => setAffiliated(e.target.value)}
        />
      </FormSection>

      <FormSection title="ঠিকানা ও কভারেজ">
        <TextField
          label="বেস ঠিকানা (English)"
          value={addressEn}
          onChange={(e) => setAddressEn(e.target.value)}
        />
        <TextField
          label="বেস ঠিকানা (বাংলা)"
          value={addressBn}
          onChange={(e) => setAddressBn(e.target.value)}
        />
        <SelectField
          label="উপজেলা"
          value={upazilaId}
          onChange={(e) => setUpazilaId(e.target.value)}
        >
          <option value="">— বেছে নিন —</option>
          {upazilas.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name_bn}
            </option>
          ))}
        </SelectField>
        <div className="md:col-span-2">
          <TextareaField
            label="কভারেজ এলাকা (বাংলা)"
            value={coverage}
            onChange={(e) => setCoverage(e.target.value)}
            rows={2}
          />
        </div>
      </FormSection>

      <FormSection title="মূল্য ও সাড়া">
        <TextField
          label="সর্বনিম্ন মূল্য (৳)"
          type="number"
          value={priceMin}
          onChange={(e) => setPriceMin(e.target.value)}
        />
        <TextField
          label="সর্বোচ্চ মূল্য (৳)"
          type="number"
          value={priceMax}
          onChange={(e) => setPriceMax(e.target.value)}
        />
        <div className="md:col-span-2">
          <TextareaField
            label="মূল্য সম্পর্কিত নোট"
            value={priceNote}
            onChange={(e) => setPriceNote(e.target.value)}
            rows={2}
          />
        </div>
        <TextField
          label="গড় সাড়া দেওয়ার সময় (মিনিট)"
          type="number"
          value={responseTime}
          onChange={(e) => setResponseTime(e.target.value)}
        />
      </FormSection>

      <section className="bg-surface border border-border rounded-2xl p-5 md:p-6">
        <header className="mb-4">
          <h2 className="font-display text-lg font-bold text-ink">
            সুবিধা ও সরঞ্জাম
          </h2>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <Toggle label="২৪/৭ চালু" checked={open24} onChange={setOpen24} />
          <Toggle
            label="দীর্ঘ দূরত্বের ট্রিপ"
            checked={longDistance}
            onChange={setLongDistance}
          />
          <Toggle label="অক্সিজেন" checked={oxygen} onChange={setOxygen} />
          <Toggle
            label="ভেন্টিলেটর"
            checked={ventilator}
            onChange={setVentilator}
          />
          <Toggle
            label="ডিফিব্রিলেটর"
            checked={defib}
            onChange={setDefib}
          />
          <Toggle label="এসি" checked={ac} onChange={setAc} />
          <Toggle label="ফ্রিজিং" checked={freezing} onChange={setFreezing} />
          <Toggle
            label="প্রশিক্ষিত স্টাফ"
            checked={trained}
            onChange={setTrained}
          />
        </div>
      </section>

      {error ? (
        <div className="flex items-start gap-2 rounded-xl border-l-4 border-emergency bg-emergency-bg px-4 py-3 text-sm text-ink">
          <AlertTriangle
            className="h-4 w-4 text-emergency shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>{error}</div>
        </div>
      ) : null}

      <FormActions
        busy={busy || isPending}
        submitLabel={mode === "create" ? "যোগ করুন" : "সংরক্ষণ করুন"}
        cancelHref="/admin/ambulance"
        extra={
          mode === "edit" ? (
            <>
              {!initial.is_verified ? (
                <PermissionGate permission="entities.verify">
                  <button
                    type="button"
                    onClick={verify}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-success text-success hover:bg-success/10 font-medium"
                  >
                    ✅ যাচাই করুন
                  </button>
                </PermissionGate>
              ) : null}
              <PermissionGate permission="entities.delete">
                <button
                  type="button"
                  onClick={deleteAmbulance}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-red-200 text-red-700 hover:bg-red-50 font-medium"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  ডিলিট
                </button>
              </PermissionGate>
            </>
          ) : null
        }
      />
    </form>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 cursor-pointer rounded-lg border border-border bg-surface px-3 py-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-primary"
      />
      <span className="text-sm text-ink">{label}</span>
    </label>
  );
}
