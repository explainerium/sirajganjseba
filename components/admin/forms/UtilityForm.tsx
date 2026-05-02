"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import {
  Field,
  FormActions,
  FormSection,
  SelectField,
  TagInput,
  TextField,
  TextareaField,
  slugify,
} from "@/components/admin/forms/FormPrimitives";
import { PermissionGate } from "@/components/admin/PermissionGate";
import {
  utilityProviderBn,
  utilityServiceBn,
  dayBn,
  ORDERED_DAYS,
  UTILITY_PROVIDER_TYPES,
  UTILITY_SERVICE_TYPES,
} from "@/lib/format";

export type UtilityFormInitial = {
  id?: string;
  slug?: string;
  name_en?: string;
  name_bn?: string;
  service_type?: string;
  provider_type?: string | null;
  address_en?: string;
  address_bn?: string;
  upazila_id?: number | null;
  phone?: string;
  hotline?: string;
  complaint_number?: string;
  emergency_phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  operating_hours?: Record<string, string> | null;
  available_24_7?: boolean;
  complaint_procedure_bn?: string;
  required_documents_bn?: string[];
  bill_payment_methods?: string[];
  service_area_bn?: string;
  service_area_en?: string;
  officer_in_charge?: string;
  officer_designation?: string;
  officer_contact?: string;
  is_verified?: boolean;
  status?: string;
};

type Props = {
  mode: "create" | "edit";
  initial?: UtilityFormInitial;
  upazilas: Array<{ id: number; name_bn: string }>;
};

const ABBREV: Record<string, string> = {
  sunday: "sun",
  monday: "mon",
  tuesday: "tue",
  wednesday: "wed",
  thursday: "thu",
  friday: "fri",
  saturday: "sat",
};

const DEFAULT_HOURS: Record<string, string> = {
  sun: "9am-5pm",
  mon: "9am-5pm",
  tue: "9am-5pm",
  wed: "9am-5pm",
  thu: "9am-5pm",
  fri: "closed",
  sat: "closed",
};

function normalizeHours(
  hours: Record<string, string> | null | undefined,
): Record<string, string> {
  if (!hours) return { ...DEFAULT_HOURS };
  const out: Record<string, string> = {};
  Object.keys(DEFAULT_HOURS).forEach((abbr) => {
    const full = Object.keys(ABBREV).find((k) => ABBREV[k] === abbr) ?? abbr;
    out[abbr] = hours[abbr] ?? hours[full] ?? DEFAULT_HOURS[abbr];
  });
  return out;
}

export function UtilityForm({ mode, initial = {}, upazilas }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [nameEn, setNameEn] = useState(initial.name_en ?? "");
  const [nameBn, setNameBn] = useState(initial.name_bn ?? "");
  const [slug, setSlug] = useState(initial.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [serviceType, setServiceType] = useState(initial.service_type ?? "electricity");
  const [providerType, setProviderType] = useState<string>(
    initial.provider_type ?? "government",
  );
  const [addressEn, setAddressEn] = useState(initial.address_en ?? "");
  const [addressBn, setAddressBn] = useState(initial.address_bn ?? "");
  const [upazilaId, setUpazilaId] = useState<string>(
    initial.upazila_id?.toString() ?? "",
  );
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [hotline, setHotline] = useState(initial.hotline ?? "");
  const [complaint, setComplaint] = useState(initial.complaint_number ?? "");
  const [whatsapp, setWhatsapp] = useState(initial.whatsapp ?? "");
  const [email, setEmail] = useState(initial.email ?? "");
  const [website, setWebsite] = useState(initial.website ?? "");
  const [hours, setHours] = useState<Record<string, string>>(
    normalizeHours(initial.operating_hours),
  );
  const [open24, setOpen24] = useState(initial.available_24_7 ?? false);
  const [procedure, setProcedure] = useState(
    initial.complaint_procedure_bn ?? "",
  );
  const [docs, setDocs] = useState<string[]>(initial.required_documents_bn ?? []);
  const [payment, setPayment] = useState<string[]>(
    initial.bill_payment_methods ?? [],
  );
  const [areaBn, setAreaBn] = useState(initial.service_area_bn ?? "");
  const [areaEn, setAreaEn] = useState(initial.service_area_en ?? "");
  const [officerName, setOfficerName] = useState(initial.officer_in_charge ?? "");
  const [officerDesignation, setOfficerDesignation] = useState(
    initial.officer_designation ?? "",
  );
  const [officerContact, setOfficerContact] = useState(
    initial.officer_contact ?? "",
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
      provider_type: providerType || null,
      address_en: addressEn.trim(),
      address_bn: addressBn.trim() || null,
      upazila_id: upazilaId ? Number(upazilaId) : null,
      phone: phone.trim() || null,
      hotline: hotline.trim() || null,
      complaint_number: complaint.trim() || null,
      whatsapp: whatsapp.trim() || null,
      email: email.trim() || null,
      website: website.trim() || null,
      operating_hours: hours,
      available_24_7: open24,
      complaint_procedure_bn: procedure.trim() || null,
      required_documents_bn: docs.length ? docs : null,
      bill_payment_methods: payment.length ? payment : null,
      service_area_bn: areaBn.trim() || null,
      service_area_en: areaEn.trim() || null,
      officer_in_charge: officerName.trim() || null,
      officer_designation: officerDesignation.trim() || null,
      officer_contact: officerContact.trim() || null,
      status,
    };

    const res =
      mode === "create"
        ? await fetch("/api/admin/utilities", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/admin/utilities/${initial.id}`, {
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
      router.push("/admin/utilities");
      router.refresh();
    });
  }

  async function verify() {
    if (!initial.id) return;
    const res = await fetch(`/api/admin/utilities/${initial.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_verified: true }),
    });
    if (res.ok) startTransition(() => router.refresh());
  }

  async function deleteUtility() {
    if (!initial.id) return;
    if (!confirm("এই ইউটিলিটি ডিলিট করবেন?")) return;
    const res = await fetch(`/api/admin/utilities/${initial.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      startTransition(() => {
        router.push("/admin/utilities");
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
          label="সেবার ধরন"
          required
          value={serviceType}
          onChange={(e) => setServiceType(e.target.value)}
        >
          {UTILITY_SERVICE_TYPES.map((t) => (
            <option key={t} value={t}>
              {utilityServiceBn(t)}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="প্রোভাইডার"
          value={providerType}
          onChange={(e) => setProviderType(e.target.value)}
        >
          <option value="">— বেছে নিন —</option>
          {UTILITY_PROVIDER_TYPES.map((p) => (
            <option key={p} value={p}>
              {utilityProviderBn(p)}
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
        </SelectField>
      </FormSection>

      <FormSection title="ঠিকানা">
        <div className="md:col-span-2">
          <TextField
            label="ঠিকানা (English)"
            required
            value={addressEn}
            onChange={(e) => setAddressEn(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <TextField
            label="ঠিকানা (বাংলা)"
            value={addressBn}
            onChange={(e) => setAddressBn(e.target.value)}
          />
        </div>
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
        <div>
          <TextField
            label="সেবা এলাকা (বাংলা)"
            value={areaBn}
            onChange={(e) => setAreaBn(e.target.value)}
            placeholder="যেমন: সিরাজগঞ্জ পৌর এলাকা"
          />
        </div>
        <div className="md:col-span-2">
          <TextField
            label="সেবা এলাকা (English)"
            value={areaEn}
            onChange={(e) => setAreaEn(e.target.value)}
          />
        </div>
      </FormSection>

      <FormSection title="যোগাযোগ ও হটলাইন">
        <TextField
          label="ফোন"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <TextField
          label="হটলাইন"
          value={hotline}
          onChange={(e) => setHotline(e.target.value)}
          placeholder="যেমন: 16999"
        />
        <TextField
          label="অভিযোগ নম্বর"
          value={complaint}
          onChange={(e) => setComplaint(e.target.value)}
        />
        <TextField
          label="হোয়াটসঅ্যাপ"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
        />
        <TextField
          label="ইমেইল"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <TextField
          label="ওয়েবসাইট"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </FormSection>

      <section className="bg-surface border border-border rounded-2xl p-5 md:p-6">
        <header className="mb-4">
          <h2 className="font-display text-lg font-bold text-ink">
            কার্যকালীন সময়সূচি
          </h2>
          <p className="text-sm text-ink-muted mt-0.5">
            প্রতিটি দিনের সময়। বন্ধ হলে &quot;closed&quot;; ২৪ ঘণ্টা হলে
            &quot;24h&quot;।
          </p>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ORDERED_DAYS.map((full) => {
            const abbr = ABBREV[full] ?? full;
            return (
              <div key={abbr}>
                <label className="block text-sm font-semibold text-ink mb-1.5">
                  {dayBn(full)}
                </label>
                <input
                  type="text"
                  value={hours[abbr] ?? ""}
                  onChange={(e) =>
                    setHours({ ...hours, [abbr]: e.target.value })
                  }
                  className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            );
          })}
        </div>
        <label className="mt-4 flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={open24}
            onChange={(e) => setOpen24(e.target.checked)}
            className="w-4 h-4 accent-primary"
          />
          <span className="text-sm text-ink">২৪/৭ সেবা (হটলাইন ইত্যাদি)</span>
        </label>
      </section>

      <FormSection title="অভিযোগ ও আবেদন">
        <div className="md:col-span-2">
          <TextareaField
            label="অভিযোগ করার পদ্ধতি (বাংলা)"
            value={procedure}
            onChange={(e) => setProcedure(e.target.value)}
            rows={4}
            placeholder="কীভাবে অভিযোগ করবেন..."
          />
        </div>
        <div className="md:col-span-2">
          <TagInput
            label="নতুন সংযোগের জন্য প্রয়োজনীয় কাগজপত্র"
            values={docs}
            onChange={setDocs}
            placeholder="জাতীয় পরিচয়পত্র..."
          />
        </div>
        <div className="md:col-span-2">
          <TagInput
            label="বিল পরিশোধের উপায়"
            values={payment}
            onChange={setPayment}
            placeholder="bKash, Nagad, Bank..."
          />
        </div>
      </FormSection>

      <FormSection title="দায়িত্বপ্রাপ্ত কর্মকর্তা">
        <TextField
          label="নাম"
          value={officerName}
          onChange={(e) => setOfficerName(e.target.value)}
        />
        <TextField
          label="পদবী"
          value={officerDesignation}
          onChange={(e) => setOfficerDesignation(e.target.value)}
        />
        <TextField
          label="যোগাযোগ নম্বর"
          value={officerContact}
          onChange={(e) => setOfficerContact(e.target.value)}
        />
      </FormSection>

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
        cancelHref="/admin/utilities"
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
                  onClick={deleteUtility}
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
