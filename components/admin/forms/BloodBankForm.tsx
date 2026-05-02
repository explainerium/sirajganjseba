"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import {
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
  bloodBankTypeBn,
  BLOOD_BANK_TYPES,
  BLOOD_GROUPS,
} from "@/lib/format";

export type BloodBankFormInitial = {
  id?: string;
  slug?: string;
  name_en?: string;
  name_bn?: string;
  bank_type?: string | null;
  phone?: string;
  emergency_phone?: string;
  hotline?: string;
  whatsapp?: string;
  email?: string;
  facebook_page?: string;
  address_en?: string;
  address_bn?: string;
  upazila_id?: number | null;
  affiliated_hospital_name?: string;
  available_24_7?: boolean;
  has_a_positive?: boolean;
  has_a_negative?: boolean;
  has_b_positive?: boolean;
  has_b_negative?: boolean;
  has_ab_positive?: boolean;
  has_ab_negative?: boolean;
  has_o_positive?: boolean;
  has_o_negative?: boolean;
  accepts_donors?: boolean;
  provides_blood?: boolean;
  testing_services?: string[];
  donation_requirements_bn?: string;
  donor_benefits_bn?: string;
  price_per_bag?: number | null;
  price_note_bn?: string;
  is_verified?: boolean;
  status?: string;
};

type Props = {
  mode: "create" | "edit";
  initial?: BloodBankFormInitial;
  upazilas: Array<{ id: number; name_bn: string }>;
};

export function BloodBankForm({ mode, initial = {}, upazilas }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [nameEn, setNameEn] = useState(initial.name_en ?? "");
  const [nameBn, setNameBn] = useState(initial.name_bn ?? "");
  const [slug, setSlug] = useState(initial.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [bankType, setBankType] = useState<string>(
    initial.bank_type ?? "voluntary_org",
  );
  const [phone, setPhone] = useState(initial.phone ?? "");
  const [emergency, setEmergency] = useState(initial.emergency_phone ?? "");
  const [hotline, setHotline] = useState(initial.hotline ?? "");
  const [whatsapp, setWhatsapp] = useState(initial.whatsapp ?? "");
  const [email, setEmail] = useState(initial.email ?? "");
  const [facebook, setFacebook] = useState(initial.facebook_page ?? "");
  const [addressEn, setAddressEn] = useState(initial.address_en ?? "");
  const [addressBn, setAddressBn] = useState(initial.address_bn ?? "");
  const [upazilaId, setUpazilaId] = useState<string>(
    initial.upazila_id?.toString() ?? "",
  );
  const [affiliated, setAffiliated] = useState(
    initial.affiliated_hospital_name ?? "",
  );
  const [open24, setOpen24] = useState(initial.available_24_7 ?? false);

  const [groups, setGroups] = useState({
    has_a_positive: initial.has_a_positive ?? true,
    has_a_negative: initial.has_a_negative ?? false,
    has_b_positive: initial.has_b_positive ?? true,
    has_b_negative: initial.has_b_negative ?? false,
    has_ab_positive: initial.has_ab_positive ?? true,
    has_ab_negative: initial.has_ab_negative ?? false,
    has_o_positive: initial.has_o_positive ?? true,
    has_o_negative: initial.has_o_negative ?? false,
  });

  const [acceptsDonors, setAcceptsDonors] = useState(
    initial.accepts_donors ?? true,
  );
  const [providesBlood, setProvidesBlood] = useState(
    initial.provides_blood ?? true,
  );
  const [testing, setTesting] = useState<string[]>(initial.testing_services ?? []);
  const [reqs, setReqs] = useState(initial.donation_requirements_bn ?? "");
  const [benefits, setBenefits] = useState(initial.donor_benefits_bn ?? "");
  const [pricePerBag, setPricePerBag] = useState<string>(
    initial.price_per_bag?.toString() ?? "",
  );
  const [priceNote, setPriceNote] = useState(initial.price_note_bn ?? "");
  const [status, setStatus] = useState(initial.status ?? "active");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const payload = {
      name_en: nameEn.trim(),
      name_bn: nameBn.trim() || null,
      slug: (slug.trim() || slugify(nameEn)).toLowerCase(),
      bank_type: bankType || null,
      phone: phone.trim(),
      emergency_phone: emergency.trim() || null,
      hotline: hotline.trim() || null,
      whatsapp: whatsapp.trim() || null,
      email: email.trim() || null,
      facebook_page: facebook.trim() || null,
      address_en: addressEn.trim(),
      address_bn: addressBn.trim() || null,
      upazila_id: upazilaId ? Number(upazilaId) : null,
      affiliated_hospital_name: affiliated.trim() || null,
      available_24_7: open24,
      ...groups,
      accepts_donors: acceptsDonors,
      provides_blood: providesBlood,
      testing_services: testing.length ? testing : null,
      donation_requirements_bn: reqs.trim() || null,
      donor_benefits_bn: benefits.trim() || null,
      price_per_bag: pricePerBag ? Number(pricePerBag) : null,
      price_note_bn: priceNote.trim() || null,
      status,
    };

    const res =
      mode === "create"
        ? await fetch("/api/admin/blood-banks", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/admin/blood-banks/${initial.id}`, {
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
      router.push("/admin/blood-banks");
      router.refresh();
    });
  }

  async function verify() {
    if (!initial.id) return;
    const res = await fetch(`/api/admin/blood-banks/${initial.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_verified: true }),
    });
    if (res.ok) startTransition(() => router.refresh());
  }

  async function deleteBank() {
    if (!initial.id) return;
    if (!confirm("এই রক্ত সংগ্রহ কেন্দ্র ডিলিট করবেন?")) return;
    const res = await fetch(`/api/admin/blood-banks/${initial.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      startTransition(() => {
        router.push("/admin/blood-banks");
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
          value={bankType}
          onChange={(e) => setBankType(e.target.value)}
        >
          <option value="">— বেছে নিন —</option>
          {BLOOD_BANK_TYPES.map((t) => (
            <option key={t} value={t}>
              {bloodBankTypeBn(t)}
            </option>
          ))}
        </SelectField>
        <TextField
          label="সংযুক্ত হাসপাতাল (নাম)"
          value={affiliated}
          onChange={(e) => setAffiliated(e.target.value)}
        />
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
          label="ফোন"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <TextField
          label="জরুরি ফোন"
          value={emergency}
          onChange={(e) => setEmergency(e.target.value)}
        />
        <TextField
          label="হটলাইন"
          value={hotline}
          onChange={(e) => setHotline(e.target.value)}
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
          label="Facebook পেজ"
          value={facebook}
          onChange={(e) => setFacebook(e.target.value)}
          placeholder="https://facebook.com/..."
        />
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
      </FormSection>

      <section className="bg-surface border border-border rounded-2xl p-5 md:p-6">
        <header className="mb-4">
          <h2 className="font-display text-lg font-bold text-ink">
            উপলব্ধ রক্তের গ্রুপ
          </h2>
        </header>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {BLOOD_GROUPS.map((g) => {
            const col = g.column as keyof typeof groups;
            return (
              <label
                key={g.key}
                className="flex items-center gap-2 cursor-pointer rounded-lg border border-border bg-surface px-3 py-2.5"
              >
                <input
                  type="checkbox"
                  checked={groups[col]}
                  onChange={(e) =>
                    setGroups({ ...groups, [col]: e.target.checked })
                  }
                  className="w-4 h-4 accent-primary"
                />
                <span className="font-display font-bold text-base">
                  {g.label}
                </span>
              </label>
            );
          })}
        </div>
      </section>

      <section className="bg-surface border border-border rounded-2xl p-5 md:p-6 space-y-4">
        <header>
          <h2 className="font-display text-lg font-bold text-ink">পরিষেবা</h2>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          <Toggle label="২৪/৭ খোলা" checked={open24} onChange={setOpen24} />
          <Toggle
            label="রক্তদান গ্রহণ করে"
            checked={acceptsDonors}
            onChange={setAcceptsDonors}
          />
          <Toggle
            label="রক্ত সরবরাহ করে"
            checked={providesBlood}
            onChange={setProvidesBlood}
          />
        </div>
        <TagInput
          label="পরীক্ষা / পরিষেবা"
          values={testing}
          onChange={setTesting}
          placeholder="HIV, HBsAg..."
        />
      </section>

      <FormSection title="দাতা ও মূল্য">
        <div className="md:col-span-2">
          <TextareaField
            label="দাতার যোগ্যতা / প্রয়োজনীয়তা (বাংলা)"
            value={reqs}
            onChange={(e) => setReqs(e.target.value)}
            rows={3}
          />
        </div>
        <div className="md:col-span-2">
          <TextareaField
            label="দাতার সুবিধা (বাংলা)"
            value={benefits}
            onChange={(e) => setBenefits(e.target.value)}
            rows={2}
          />
        </div>
        <TextField
          label="মূল্য (ব্যাগ প্রতি ৳)"
          type="number"
          value={pricePerBag}
          onChange={(e) => setPricePerBag(e.target.value)}
        />
        <div className="md:col-span-2">
          <TextareaField
            label="মূল্য সম্পর্কিত নোট"
            value={priceNote}
            onChange={(e) => setPriceNote(e.target.value)}
            rows={2}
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
        cancelHref="/admin/blood-banks"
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
                  onClick={deleteBank}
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
