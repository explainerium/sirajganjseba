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

export type HospitalFormInitial = {
  id?: string;
  slug?: string;
  name_en?: string;
  name_bn?: string;
  type?: string;
  address_en?: string;
  address_bn?: string;
  upazila_id?: number | null;
  phone?: string;
  emergency_phone?: string;
  alternate_phone?: string;
  email?: string;
  website?: string;
  bed_count?: number | null;
  services?: string[];
  open_24_hours?: boolean;
  is_verified?: boolean;
  status?: string;
};

type HospitalFormProps = {
  mode: "create" | "edit";
  initial?: HospitalFormInitial;
  upazilas: Array<{ id: number; name_bn: string }>;
};

const TYPE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: "government", label: "সরকারি" },
  { value: "private", label: "বেসরকারি" },
  { value: "ngo", label: "এনজিও" },
  { value: "specialized", label: "বিশেষায়িত" },
  { value: "clinic", label: "ক্লিনিক" },
  { value: "diagnostic", label: "ডায়াগনস্টিক" },
];

export function HospitalForm({ mode, initial = {}, upazilas }: HospitalFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [nameEn, setNameEn] = useState(initial.name_en ?? "");
  const [nameBn, setNameBn] = useState(initial.name_bn ?? "");
  const [slug, setSlug] = useState(initial.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [type, setType] = useState(initial.type ?? "private");
  const [addressEn, setAddressEn] = useState(initial.address_en ?? "");
  const [addressBn, setAddressBn] = useState(initial.address_bn ?? "");
  const [upazilaId, setUpazilaId] = useState<string>(
    initial.upazila_id?.toString() ?? "",
  );
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [emergencyPhone, setEmergencyPhone] = useState(
    initial.emergency_phone ?? "",
  );
  const [alternatePhone, setAlternatePhone] = useState(
    initial.alternate_phone ?? "",
  );
  const [email, setEmail] = useState(initial.email ?? "");
  const [website, setWebsite] = useState(initial.website ?? "");
  const [bedCount, setBedCount] = useState<string>(
    initial.bed_count?.toString() ?? "",
  );
  const [services, setServices] = useState<string[]>(initial.services ?? []);
  const [open24h, setOpen24h] = useState(initial.open_24_hours ?? false);
  const [status, setStatus] = useState(initial.status ?? "active");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const payload = {
      name_en: nameEn.trim(),
      name_bn: nameBn.trim() || null,
      slug: (slug.trim() || slugify(nameEn)).toLowerCase(),
      type,
      address_en: addressEn.trim(),
      address_bn: addressBn.trim() || null,
      upazila_id: upazilaId ? Number(upazilaId) : null,
      phone: phone.trim() || null,
      emergency_phone: emergencyPhone.trim() || null,
      alternate_phone: alternatePhone.trim() || null,
      email: email.trim() || null,
      website: website.trim() || null,
      bed_count: bedCount ? Number(bedCount) : null,
      services: services.length ? services : null,
      open_24_hours: open24h,
      status,
    };

    const res =
      mode === "create"
        ? await fetch("/api/admin/hospitals", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/admin/hospitals/${initial.id}`, {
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
      router.push("/admin/hospitals");
      router.refresh();
    });
  }

  async function verify() {
    if (!initial.id) return;
    const res = await fetch(`/api/admin/hospitals/${initial.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_verified: true }),
    });
    if (res.ok) startTransition(() => router.refresh());
  }

  async function deleteHospital() {
    if (!initial.id) return;
    if (!confirm("এই হাসপাতাল ডিলিট করবেন?")) return;
    const res = await fetch(`/api/admin/hospitals/${initial.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      startTransition(() => {
        router.push("/admin/hospitals");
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
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          {TYPE_OPTIONS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </SelectField>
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
      </FormSection>

      <FormSection title="যোগাযোগ">
        <TextField
          label="ফোন"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <TextField
          label="জরুরি ফোন"
          value={emergencyPhone}
          onChange={(e) => setEmergencyPhone(e.target.value)}
        />
        <TextField
          label="বিকল্প ফোন"
          value={alternatePhone}
          onChange={(e) => setAlternatePhone(e.target.value)}
        />
        <TextField
          label="ইমেইল"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="md:col-span-2">
          <TextField
            label="ওয়েবসাইট"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://..."
          />
        </div>
      </FormSection>

      <FormSection title="সেবা ও ক্ষমতা">
        <TextField
          label="শয্যাসংখ্যা"
          type="number"
          value={bedCount}
          onChange={(e) => setBedCount(e.target.value)}
        />
        <Field label="২৪ ঘণ্টা খোলা">
          <label className="inline-flex items-center gap-2 mt-2">
            <input
              type="checkbox"
              checked={open24h}
              onChange={(e) => setOpen24h(e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-sm text-ink">হ্যাঁ, ২৪/৭ খোলা</span>
          </label>
        </Field>
        <div className="md:col-span-2">
          <TagInput
            label="সেবাসমূহ"
            values={services}
            onChange={setServices}
            placeholder="জরুরি বিভাগ, আইসিইউ..."
            hint="Enter চাপুন প্রতিটি সেবা যোগ করতে"
          />
        </div>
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
        cancelHref="/admin/hospitals"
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
                  onClick={deleteHospital}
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
