"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { Plus, Trash2, AlertTriangle, Loader2 } from "lucide-react";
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
import type { Chamber } from "@/types/database";

export type DoctorFormInitial = {
  id?: string;
  slug?: string;
  name_en?: string;
  name_bn?: string;
  designation?: string;
  gender?: "male" | "female" | "other" | "unknown" | null;
  qualifications?: string[];
  bmdc_number?: string;
  specialty_id?: number | null;
  phone?: string;
  alternate_phone?: string;
  whatsapp?: string;
  email?: string;
  primary_hospital_id?: string | null;
  upazila_id?: number | null;
  chambers?: Chamber[];
  consultation_fee_min?: number | null;
  consultation_fee_max?: number | null;
  years_experience?: number | null;
  languages?: string[];
  bio_bn?: string;
  bio_en?: string;
  is_verified?: boolean;
  status?: "active" | "inactive" | "pending_review" | "flagged";
};

type RefOption = { id: number | string; label: string };

type DoctorFormProps = {
  mode: "create" | "edit";
  initial?: DoctorFormInitial;
  specialties: Array<{ id: number; name_bn: string }>;
  upazilas: Array<{ id: number; name_bn: string }>;
  hospitals: Array<{ id: string; name_bn: string | null; name_en: string }>;
};

export function DoctorForm({
  mode,
  initial = {},
  specialties,
  upazilas,
  hospitals,
}: DoctorFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [nameEn, setNameEn] = useState(initial.name_en ?? "");
  const [nameBn, setNameBn] = useState(initial.name_bn ?? "");
  const [slug, setSlug] = useState(initial.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [designation, setDesignation] = useState(initial.designation ?? "");
  const [gender, setGender] = useState<string>(initial.gender ?? "unknown");
  const [qualifications, setQualifications] = useState<string[]>(
    initial.qualifications ?? [],
  );
  const [bmdcNumber, setBmdcNumber] = useState(initial.bmdc_number ?? "");
  const [specialtyId, setSpecialtyId] = useState<string>(
    initial.specialty_id?.toString() ?? "",
  );
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [alternatePhone, setAlternatePhone] = useState(
    initial.alternate_phone ?? "",
  );
  const [whatsapp, setWhatsapp] = useState(initial.whatsapp ?? "");
  const [email, setEmail] = useState(initial.email ?? "");
  const [primaryHospitalId, setPrimaryHospitalId] = useState<string>(
    initial.primary_hospital_id ?? "",
  );
  const [upazilaId, setUpazilaId] = useState<string>(
    initial.upazila_id?.toString() ?? "",
  );
  const [chambers, setChambers] = useState<Chamber[]>(initial.chambers ?? []);
  const [feeMin, setFeeMin] = useState<string>(
    initial.consultation_fee_min?.toString() ?? "",
  );
  const [feeMax, setFeeMax] = useState<string>(
    initial.consultation_fee_max?.toString() ?? "",
  );
  const [years, setYears] = useState<string>(
    initial.years_experience?.toString() ?? "",
  );
  const [languages, setLanguages] = useState<string[]>(
    initial.languages ?? ["Bangla"],
  );
  const [bioBn, setBioBn] = useState(initial.bio_bn ?? "");
  const [bioEn, setBioEn] = useState(initial.bio_en ?? "");
  const [status, setStatus] = useState<string>(initial.status ?? "active");

  function syncSlugFromName(value: string) {
    setNameEn(value);
    if (!slugTouched) setSlug(slugify(value));
  }

  function addChamber() {
    setChambers([
      ...chambers,
      { name: "", address: "", phone: "", hours: "", fee_min: undefined, fee_max: undefined },
    ]);
  }
  function updateChamber(i: number, patch: Partial<Chamber>) {
    setChambers((prev) =>
      prev.map((c, idx) => (idx === i ? { ...c, ...patch } : c)),
    );
  }
  function removeChamber(i: number) {
    setChambers((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const payload = {
      name_en: nameEn.trim(),
      name_bn: nameBn.trim() || null,
      slug: (slug.trim() || slugify(nameEn)).toLowerCase(),
      designation: designation.trim() || null,
      gender: gender || "unknown",
      qualifications: qualifications.length ? qualifications : null,
      bmdc_number: bmdcNumber.trim() || null,
      specialty_id: specialtyId ? Number(specialtyId) : null,
      phone: phone.trim() || null,
      alternate_phone: alternatePhone.trim() || null,
      whatsapp: whatsapp.trim() || null,
      email: email.trim() || null,
      primary_hospital_id: primaryHospitalId || null,
      upazila_id: upazilaId ? Number(upazilaId) : null,
      chambers: chambers.filter(
        (c) => c.name || c.address || c.phone || c.hours,
      ),
      consultation_fee_min: feeMin ? Number(feeMin) : null,
      consultation_fee_max: feeMax ? Number(feeMax) : null,
      years_experience: years ? Number(years) : null,
      languages: languages.length ? languages : ["Bangla"],
      bio_bn: bioBn.trim() || null,
      bio_en: bioEn.trim() || null,
      status,
    };

    try {
      const res =
        mode === "create"
          ? await fetch("/api/admin/doctors", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            })
          : await fetch(`/api/admin/doctors/${initial.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
            });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body?.error ?? "সংরক্ষণ করা যায়নি");
        return;
      }
      startTransition(() => {
        router.push("/admin/doctors");
        router.refresh();
      });
    } finally {
      setBusy(false);
    }
  }

  async function verifyDoctor() {
    if (!initial.id) return;
    const res = await fetch(`/api/admin/doctors/${initial.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_verified: true }),
    });
    if (res.ok) {
      startTransition(() => router.refresh());
    }
  }

  async function deleteDoctor() {
    if (!initial.id) return;
    if (!confirm("এই ডাক্তারকে ডিলিট করবেন? এই কাজটি undo করা যাবে না।")) return;
    const res = await fetch(`/api/admin/doctors/${initial.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      startTransition(() => {
        router.push("/admin/doctors");
        router.refresh();
      });
    } else {
      const body = await res.json().catch(() => ({}));
      alert(body?.error ?? "ডিলিট করা যায়নি");
    }
  }

  return (
    <form onSubmit={onSubmit} className="px-4 md:px-8 py-6 space-y-5">
      <FormSection title="মূল তথ্য">
        <TextField
          label="নাম (English)"
          name="name_en"
          required
          value={nameEn}
          onChange={(e) => syncSlugFromName(e.target.value)}
          placeholder="Dr. Abdur Rahman"
        />
        <TextField
          label="নাম (বাংলা)"
          name="name_bn"
          required
          value={nameBn}
          onChange={(e) => setNameBn(e.target.value)}
          placeholder="ডা. আব্দুর রহমান"
        />
        <TextField
          label="Slug"
          name="slug"
          required
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            setSlugTouched(true);
          }}
          hint="URL-এ ব্যবহৃত হবে। ইংরেজি, সংখ্যা ও hyphen ব্যবহার করুন।"
        />
        <TextField
          label="পদবী / Designation"
          name="designation"
          value={designation}
          onChange={(e) => setDesignation(e.target.value)}
          placeholder="সহযোগী অধ্যাপক, মেডিসিন"
        />
        <SelectField
          label="লিঙ্গ"
          name="gender"
          value={gender}
          onChange={(e) => setGender(e.target.value)}
        >
          <option value="unknown">অজানা</option>
          <option value="male">পুরুষ</option>
          <option value="female">মহিলা</option>
          <option value="other">অন্যান্য</option>
        </SelectField>
        <SelectField
          label="স্ট্যাটাস"
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="active">সক্রিয়</option>
          <option value="inactive">নিষ্ক্রিয়</option>
          <option value="pending_review">পর্যালোচনাধীন</option>
          <option value="flagged">ফ্ল্যাগড</option>
        </SelectField>
      </FormSection>

      <FormSection title="শিক্ষাগত যোগ্যতা ও BMDC">
        <div className="md:col-span-2">
          <TagInput
            label="যোগ্যতা (Qualifications)"
            values={qualifications}
            onChange={setQualifications}
            placeholder="MBBS, FCPS (Medicine)..."
            hint="Enter বা কমা চাপুন প্রতিটি যোগ্যতা যোগ করতে"
          />
        </div>
        <TextField
          label="BMDC নম্বর"
          name="bmdc_number"
          value={bmdcNumber}
          onChange={(e) => setBmdcNumber(e.target.value)}
          placeholder="A-12345"
        />
      </FormSection>

      <FormSection title="বিশেষত্ব">
        <SelectField
          label="বিশেষত্ব"
          name="specialty_id"
          value={specialtyId}
          onChange={(e) => setSpecialtyId(e.target.value)}
        >
          <option value="">— বেছে নিন —</option>
          {specialties.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name_bn}
            </option>
          ))}
        </SelectField>
      </FormSection>

      <FormSection title="যোগাযোগ">
        <TextField
          label="ফোন"
          name="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+8801..."
        />
        <TextField
          label="বিকল্প ফোন"
          name="alternate_phone"
          value={alternatePhone}
          onChange={(e) => setAlternatePhone(e.target.value)}
        />
        <TextField
          label="হোয়াটসঅ্যাপ"
          name="whatsapp"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
        />
        <TextField
          label="ইমেইল"
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </FormSection>

      <FormSection title="অবস্থান ও হাসপাতাল">
        <SelectField
          label="প্রাথমিক হাসপাতাল"
          name="primary_hospital_id"
          value={primaryHospitalId}
          onChange={(e) => setPrimaryHospitalId(e.target.value)}
        >
          <option value="">— কোনোটি নয় —</option>
          {hospitals.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name_bn ?? h.name_en}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="উপজেলা"
          name="upazila_id"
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
      </FormSection>

      <section className="bg-surface border border-border rounded-2xl p-5 md:p-6">
        <header className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">চেম্বারসমূহ</h2>
            <p className="text-sm text-ink-muted mt-0.5">
              যেখানে ডাক্তার রোগী দেখেন
            </p>
          </div>
          <button
            type="button"
            onClick={addChamber}
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:bg-primary-50 px-3 py-1.5 rounded-lg"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            চেম্বার যোগ করুন
          </button>
        </header>

        {chambers.length === 0 ? (
          <p className="text-sm text-ink-subtle py-4 text-center border border-dashed border-border rounded-xl">
            কোন চেম্বার যোগ করা হয়নি।
          </p>
        ) : (
          <div className="space-y-4">
            {chambers.map((c, i) => (
              <div
                key={i}
                className="border border-border rounded-xl p-4 relative"
              >
                <button
                  type="button"
                  onClick={() => removeChamber(i)}
                  aria-label="চেম্বার সরান"
                  className="absolute top-2 right-2 p-1.5 text-ink-subtle hover:text-emergency"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Field label={`চেম্বার #${i + 1} নাম`}>
                    <input
                      value={c.name ?? ""}
                      onChange={(e) =>
                        updateChamber(i, { name: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </Field>
                  <Field label="ঠিকানা">
                    <input
                      value={c.address ?? ""}
                      onChange={(e) =>
                        updateChamber(i, { address: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </Field>
                  <Field label="ফোন">
                    <input
                      value={c.phone ?? ""}
                      onChange={(e) =>
                        updateChamber(i, { phone: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </Field>
                  <Field
                    label="সময়সূচি"
                    hint='যেমন: "শনি-বৃহ, সন্ধ্যা ৬টা - রাত ১০টা"'
                  >
                    <input
                      value={c.hours ?? ""}
                      onChange={(e) =>
                        updateChamber(i, { hours: e.target.value })
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </Field>
                  <Field label="সর্বনিম্ন ফি">
                    <input
                      type="number"
                      value={c.fee_min ?? ""}
                      onChange={(e) =>
                        updateChamber(i, {
                          fee_min: e.target.value
                            ? Number(e.target.value)
                            : undefined,
                        })
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </Field>
                  <Field label="সর্বোচ্চ ফি">
                    <input
                      type="number"
                      value={c.fee_max ?? ""}
                      onChange={(e) =>
                        updateChamber(i, {
                          fee_max: e.target.value
                            ? Number(e.target.value)
                            : undefined,
                        })
                      }
                      className="w-full min-h-[40px] px-3 rounded-lg border border-border focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </Field>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <FormSection title="ফি ও অভিজ্ঞতা">
        <TextField
          label="সর্বনিম্ন ভিজিট ফি (BDT)"
          name="consultation_fee_min"
          type="number"
          value={feeMin}
          onChange={(e) => setFeeMin(e.target.value)}
        />
        <TextField
          label="সর্বোচ্চ ভিজিট ফি (BDT)"
          name="consultation_fee_max"
          type="number"
          value={feeMax}
          onChange={(e) => setFeeMax(e.target.value)}
        />
        <TextField
          label="অভিজ্ঞতা (বছর)"
          name="years_experience"
          type="number"
          value={years}
          onChange={(e) => setYears(e.target.value)}
        />
        <div>
          <TagInput
            label="ভাষা"
            values={languages}
            onChange={setLanguages}
            placeholder="Bangla, English..."
          />
        </div>
      </FormSection>

      <FormSection title="পরিচিতি / Bio">
        <div className="md:col-span-2">
          <TextareaField
            label="পরিচিতি (বাংলা)"
            name="bio_bn"
            rows={4}
            value={bioBn}
            onChange={(e) => setBioBn(e.target.value)}
          />
        </div>
        <div className="md:col-span-2">
          <TextareaField
            label="পরিচিতি (English)"
            name="bio_en"
            rows={4}
            value={bioEn}
            onChange={(e) => setBioEn(e.target.value)}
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
        cancelHref="/admin/doctors"
        extra={
          mode === "edit" ? (
            <>
              {!initial.is_verified ? (
                <PermissionGate permission="entities.verify">
                  <button
                    type="button"
                    onClick={verifyDoctor}
                    className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-success text-success hover:bg-success/10 font-medium"
                  >
                    ✅ যাচাই করুন
                  </button>
                </PermissionGate>
              ) : null}
              <PermissionGate permission="entities.delete">
                <button
                  type="button"
                  onClick={deleteDoctor}
                  className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-red-200 text-red-700 hover:bg-red-50 font-medium"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  ডিলিট করুন
                </button>
              </PermissionGate>
            </>
          ) : null
        }
      />
    </form>
  );
}
