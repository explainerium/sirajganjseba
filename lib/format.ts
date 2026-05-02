const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaDigits(input: string | number | null | undefined): string {
  if (input === null || input === undefined) return "";
  return String(input).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

export function initialsOf(name: string): string {
  const parts = name
    .replace(/^(ডা\.?|Dr\.?)\s*/i, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2);
  return parts.map((p) => p[0] ?? "").join("").toUpperCase() || "?";
}

export function feeRange(min: number | null, max: number | null): string | null {
  if (min && max && min !== max) return `৳${toBanglaDigits(min)}-${toBanglaDigits(max)}`;
  if (min) return `৳${toBanglaDigits(min)}`;
  if (max) return `৳${toBanglaDigits(max)}`;
  return null;
}

export function formatRelative(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

export function telHref(phone: string | null | undefined): string | undefined {
  if (!phone) return undefined;
  return `tel:${phone.replace(/[^+\d]/g, "")}`;
}

const HOSPITAL_TYPE_BN: Record<string, string> = {
  government: "সরকারি",
  private: "বেসরকারি",
  ngo: "এনজিও",
  specialized: "বিশেষায়িত",
  clinic: "ক্লিনিক",
  diagnostic: "ডায়াগনস্টিক",
};

export function hospitalTypeBn(type: string | null | undefined): string {
  if (!type) return "";
  return HOSPITAL_TYPE_BN[type] ?? type;
}

const UTILITY_SERVICE_BN: Record<string, string> = {
  electricity: "বিদ্যুৎ",
  water: "পানি",
  gas: "গ্যাস",
  internet: "ইন্টারনেট",
};

const UTILITY_SERVICE_ICON: Record<string, string> = {
  electricity: "⚡",
  water: "💧",
  gas: "🔥",
  internet: "📡",
};

const UTILITY_PROVIDER_BN: Record<string, string> = {
  government: "সরকারি",
  private: "বেসরকারি",
  cooperative: "সমবায়",
};

export function utilityServiceBn(type: string | null | undefined): string {
  if (!type) return "";
  return UTILITY_SERVICE_BN[type] ?? type;
}

export function utilityServiceIcon(type: string | null | undefined): string {
  if (!type) return "⚡";
  return UTILITY_SERVICE_ICON[type] ?? "⚡";
}

export function utilityProviderBn(type: string | null | undefined): string {
  if (!type) return "";
  return UTILITY_PROVIDER_BN[type] ?? type;
}

export const UTILITY_SERVICE_TYPES = [
  "electricity",
  "water",
  "gas",
  "internet",
] as const;

export const UTILITY_PROVIDER_TYPES = [
  "government",
  "private",
  "cooperative",
] as const;

const AMBULANCE_SERVICE_BN: Record<string, string> = {
  government: "সরকারি",
  private: "বেসরকারি",
  hospital_affiliated: "হাসপাতাল ভিত্তিক",
  ngo: "এনজিও",
};

const AMBULANCE_SERVICE_ICON: Record<string, string> = {
  government: "🏛️",
  private: "🏢",
  hospital_affiliated: "🏥",
  ngo: "❤️",
};

const AMBULANCE_CATEGORY_BN: Record<string, string> = {
  basic: "বেসিক",
  ac: "এসি",
  icu: "আইসিইউ",
  icu_ac: "আইসিইউ + এসি",
  freezing: "ফ্রিজিং",
};

export const AMBULANCE_SERVICE_TYPES = [
  "government",
  "private",
  "hospital_affiliated",
  "ngo",
] as const;

export const AMBULANCE_CATEGORIES = [
  "basic",
  "ac",
  "icu",
  "icu_ac",
  "freezing",
] as const;

export function ambulanceServiceBn(type: string | null | undefined): string {
  if (!type) return "";
  return AMBULANCE_SERVICE_BN[type] ?? type;
}

export function ambulanceServiceIcon(type: string | null | undefined): string {
  if (!type) return "🚑";
  return AMBULANCE_SERVICE_ICON[type] ?? "🚑";
}

export function ambulanceCategoryBn(cat: string | null | undefined): string {
  if (!cat) return "";
  return AMBULANCE_CATEGORY_BN[cat] ?? cat;
}

const BLOOD_BANK_BN: Record<string, string> = {
  government: "সরকারি",
  private: "বেসরকারি",
  hospital_affiliated: "হাসপাতাল ভিত্তিক",
  ngo: "এনজিও",
  voluntary_org: "স্বেচ্ছাসেবী সংগঠন",
};

export const BLOOD_BANK_TYPES = [
  "government",
  "private",
  "hospital_affiliated",
  "ngo",
  "voluntary_org",
] as const;

export function bloodBankTypeBn(type: string | null | undefined): string {
  if (!type) return "";
  return BLOOD_BANK_BN[type] ?? type;
}

export type BloodGroupKey =
  | "a_positive"
  | "a_negative"
  | "b_positive"
  | "b_negative"
  | "ab_positive"
  | "ab_negative"
  | "o_positive"
  | "o_negative";

export const BLOOD_GROUPS: ReadonlyArray<{
  key: BloodGroupKey;
  label: string;
  column: string;
}> = [
  { key: "a_positive", label: "A+", column: "has_a_positive" },
  { key: "a_negative", label: "A−", column: "has_a_negative" },
  { key: "b_positive", label: "B+", column: "has_b_positive" },
  { key: "b_negative", label: "B−", column: "has_b_negative" },
  { key: "ab_positive", label: "AB+", column: "has_ab_positive" },
  { key: "ab_negative", label: "AB−", column: "has_ab_negative" },
  { key: "o_positive", label: "O+", column: "has_o_positive" },
  { key: "o_negative", label: "O−", column: "has_o_negative" },
];

export function bloodGroupColumn(key: string): string | null {
  const found = BLOOD_GROUPS.find((g) => g.key === key);
  return found?.column ?? null;
}

export function bloodGroupLabel(key: string): string {
  const found = BLOOD_GROUPS.find((g) => g.key === key);
  return found?.label ?? key;
}

export function priceRangeBn(
  min: number | null | undefined,
  max: number | null | undefined,
): string | null {
  if (min == null && max == null) return null;
  if (min === 0 && (max === null || max === undefined || max === 0)) {
    return "বিনামূল্যে";
  }
  if (min != null && max != null && min !== max) {
    return `৳${toBanglaDigits(min)} – ৳${toBanglaDigits(max)}`;
  }
  if (min != null) return `৳${toBanglaDigits(min)}`;
  if (max != null) return `৳${toBanglaDigits(max)}`;
  return null;
}

const DAY_BN: Record<string, string> = {
  sunday: "রবিবার", sun: "রবিবার",
  monday: "সোমবার", mon: "সোমবার",
  tuesday: "মঙ্গলবার", tue: "মঙ্গলবার",
  wednesday: "বুধবার", wed: "বুধবার",
  thursday: "বৃহস্পতিবার", thu: "বৃহস্পতিবার",
  friday: "শুক্রবার", fri: "শুক্রবার",
  saturday: "শনিবার", sat: "শনিবার",
};

// JS Date.getDay() → 0=Sunday ... 6=Saturday. Pairs are [full, abbrev].
const DAY_KEYS: ReadonlyArray<readonly [string, string]> = [
  ["sunday", "sun"],
  ["monday", "mon"],
  ["tuesday", "tue"],
  ["wednesday", "wed"],
  ["thursday", "thu"],
  ["friday", "fri"],
  ["saturday", "sat"],
];

export const ORDERED_DAYS = DAY_KEYS.map((p) => p[0]) as ReadonlyArray<string>;

export function dayBn(day: string): string {
  return DAY_BN[day.toLowerCase()] ?? day;
}

// Read an hour string from an operating_hours JSONB that may use full or
// abbreviated day keys. Accepts either lookup form.
export function hoursFor(
  hours: Record<string, string> | null | undefined,
  day: string,
): string | null {
  if (!hours) return null;
  const d = day.toLowerCase();
  const full = DAY_KEYS.find((p) => p[0] === d || p[1] === d);
  if (!full) return hours[d] ?? null;
  return hours[full[0]] ?? hours[full[1]] ?? null;
}

export function todayHours(
  hours: Record<string, string> | null | undefined,
): string | null {
  return hoursFor(hours, ORDERED_DAYS[new Date().getDay()]);
}
