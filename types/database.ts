// Hand-written database types matching supabase/migrations/001_initial_schema.sql.
// Regenerate via `npx supabase gen types typescript --project-id <id>` once the
// Supabase CLI is set up; keep this file as the source of truth until then.

export type Gender = "male" | "female" | "other" | "unknown";

export type HospitalType =
  | "government"
  | "private"
  | "ngo"
  | "specialized"
  | "clinic"
  | "diagnostic";

export type DoctorStatus = "active" | "inactive" | "pending_review" | "flagged";

export type EntityStatus = "active" | "inactive";

export type ReportEntityType =
  | "doctor"
  | "hospital"
  | "gov_office"
  | "emergency"
  | "utility"
  | "ambulance"
  | "blood_bank";

export type AmbulanceServiceType =
  | "government"
  | "private"
  | "hospital_affiliated"
  | "ngo";

export type AmbulanceCategory =
  | "basic"
  | "ac"
  | "icu"
  | "icu_ac"
  | "freezing";

export type BloodBankType =
  | "government"
  | "private"
  | "hospital_affiliated"
  | "ngo"
  | "voluntary_org";

export type BloodGroupKey =
  | "a_positive"
  | "a_negative"
  | "b_positive"
  | "b_negative"
  | "ab_positive"
  | "ab_negative"
  | "o_positive"
  | "o_negative";

export type UtilityServiceType =
  | "electricity"
  | "water"
  | "gas"
  | "internet";

export type UtilityProviderType = "government" | "private" | "cooperative";

export type ReportIssueType =
  | "wrong_phone"
  | "wrong_address"
  | "doctor_moved"
  | "closed_permanently"
  | "wrong_hours"
  | "wrong_fee"
  | "other";

export type ReportStatus = "pending" | "verified" | "resolved" | "rejected";

export type Chamber = {
  name?: string;
  address?: string;
  phone?: string;
  hours?: string;
  fee_min?: number;
  fee_max?: number;
};

export type OperatingHours = Record<string, string>;

export type Specialty = {
  id: number;
  slug: string;
  name_en: string;
  name_bn: string;
  icon: string | null;
  sort_order: number;
  created_at: string;
};

export type OfficeCategory = {
  id: number;
  slug: string;
  name_en: string;
  name_bn: string;
  icon: string | null;
  parent_id: number | null;
  sort_order: number;
};

export type Upazila = {
  id: number;
  slug: string;
  name_en: string;
  name_bn: string;
  latitude: number | null;
  longitude: number | null;
};

export type Hospital = {
  id: string;
  name_en: string;
  name_bn: string | null;
  slug: string;
  type: HospitalType | null;
  address_en: string;
  address_bn: string | null;
  upazila_id: number | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  emergency_phone: string | null;
  alternate_phone: string | null;
  email: string | null;
  website: string | null;
  bed_count: number | null;
  services: string[] | null;
  specialties: number[] | null;
  open_24_hours: boolean;
  operating_hours: OperatingHours | null;
  photos: string[] | null;
  data_source: string;
  source_url: string | null;
  google_place_id: string | null;
  is_verified: boolean;
  status: string;
  view_count: number;
  report_count: number;
  created_at: string;
  updated_at: string;
};

export type Doctor = {
  id: string;
  name_en: string;
  name_bn: string | null;
  slug: string;
  qualifications: string[] | null;
  bmdc_number: string | null;
  specialty_id: number | null;
  secondary_specialties: number[] | null;
  designation: string | null;
  gender: Gender | null;
  primary_hospital_id: string | null;
  chambers: Chamber[];
  phone: string | null;
  alternate_phone: string | null;
  whatsapp: string | null;
  email: string | null;
  profile_photo_url: string | null;
  upazila_id: number | null;
  latitude: number | null;
  longitude: number | null;
  consultation_fee_min: number | null;
  consultation_fee_max: number | null;
  years_experience: number | null;
  languages: string[];
  bio_en: string | null;
  bio_bn: string | null;
  data_source: string;
  source_url: string | null;
  is_verified: boolean;
  verification_date: string | null;
  status: DoctorStatus;
  view_count: number;
  report_count: number;
  created_at: string;
  updated_at: string;
};

export type GovernmentOffice = {
  id: string;
  name_en: string;
  name_bn: string | null;
  slug: string;
  category_id: number | null;
  address_en: string;
  address_bn: string | null;
  upazila_id: number | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  hotline: string | null;
  fax: string | null;
  email: string | null;
  website: string | null;
  operating_hours: OperatingHours | null;
  weekly_off: string[];
  officer_in_charge: string | null;
  officer_designation: string | null;
  officer_contact: string | null;
  services_offered_en: string[] | null;
  services_offered_bn: string[] | null;
  documents_required_en: string | null;
  documents_required_bn: string | null;
  fees_info: string | null;
  data_source: string;
  source_url: string | null;
  status: string;
  view_count: number;
  report_count: number;
  created_at: string;
  updated_at: string;
};

export type EmergencyContact = {
  id: string;
  service_type: string;
  name_en: string;
  name_bn: string | null;
  phone: string;
  alternate_phone: string | null;
  coverage_area_en: string | null;
  coverage_area_bn: string | null;
  available_24_7: boolean;
  available_hours: string | null;
  upazila_id: number | null;
  is_national: boolean;
  sort_order: number;
  status: string;
  created_at: string;
};

export type UserReport = {
  id: string;
  entity_type: ReportEntityType;
  entity_id: string;
  issue_type: ReportIssueType;
  description: string | null;
  correct_info: string | null;
  reporter_phone: string | null;
  reporter_name: string | null;
  ip_address: string | null;
  user_agent: string | null;
  status: ReportStatus;
  resolved_at: string | null;
  admin_notes: string | null;
  created_at: string;
};

// Commonly joined shapes used by pages.

export type DoctorWithRelations = Doctor & {
  specialty: Pick<Specialty, "id" | "slug" | "name_bn" | "name_en" | "icon"> | null;
  upazila: Pick<Upazila, "id" | "slug" | "name_bn" | "name_en"> | null;
  primary_hospital: Pick<Hospital, "id" | "slug" | "name_bn" | "name_en"> | null;
};

export type HospitalWithRelations = Hospital & {
  upazila: Pick<Upazila, "id" | "slug" | "name_bn" | "name_en"> | null;
};

export type GovernmentOfficeWithRelations = GovernmentOffice & {
  category: Pick<OfficeCategory, "id" | "slug" | "name_bn" | "name_en" | "icon"> | null;
  upazila: Pick<Upazila, "id" | "slug" | "name_bn" | "name_en"> | null;
};

export type UtilityService = {
  id: string;
  name_en: string;
  name_bn: string | null;
  slug: string;
  service_type: UtilityServiceType;
  provider_type: UtilityProviderType | null;
  address_en: string;
  address_bn: string | null;
  upazila_id: number | null;
  latitude: number | null;
  longitude: number | null;
  phone: string | null;
  hotline: string | null;
  complaint_number: string | null;
  emergency_phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  operating_hours: OperatingHours | null;
  available_24_7: boolean;
  complaint_procedure_bn: string | null;
  required_documents_bn: string[] | null;
  bill_payment_methods: string[] | null;
  service_area_bn: string | null;
  service_area_en: string | null;
  officer_in_charge: string | null;
  officer_designation: string | null;
  officer_contact: string | null;
  data_source: string;
  source_url: string | null;
  is_verified: boolean;
  verification_date: string | null;
  status: string;
  view_count: number;
  report_count: number;
  created_at: string;
  updated_at: string;
};

export type UtilityServiceWithRelations = UtilityService & {
  upazila: Pick<Upazila, "id" | "slug" | "name_bn" | "name_en"> | null;
};

export type AmbulanceService = {
  id: string;
  name_en: string;
  name_bn: string | null;
  slug: string;
  service_type: AmbulanceServiceType;
  ambulance_category: AmbulanceCategory | null;
  primary_phone: string;
  alternate_phone: string | null;
  whatsapp: string | null;
  affiliated_hospital_id: string | null;
  affiliated_hospital_name: string | null;
  base_address_en: string | null;
  base_address_bn: string | null;
  upazila_id: number | null;
  coverage_area_bn: string | null;
  latitude: number | null;
  longitude: number | null;
  available_24_7: boolean;
  operating_hours: OperatingHours | null;
  price_range_min: number | null;
  price_range_max: number | null;
  price_note_bn: string | null;
  has_oxygen: boolean;
  has_ventilator: boolean;
  has_defibrillator: boolean;
  has_ac: boolean;
  has_freezing: boolean;
  trained_staff: boolean;
  response_time_minutes: number | null;
  covers_long_distance: boolean;
  data_source: string;
  source_url: string | null;
  is_verified: boolean;
  verification_date: string | null;
  status: string;
  view_count: number;
  report_count: number;
  created_at: string;
  updated_at: string;
};

export type AmbulanceServiceWithRelations = AmbulanceService & {
  upazila: Pick<Upazila, "id" | "slug" | "name_bn" | "name_en"> | null;
  affiliated_hospital: Pick<
    Hospital,
    "id" | "slug" | "name_bn" | "name_en"
  > | null;
};

export type BloodBank = {
  id: string;
  name_en: string;
  name_bn: string | null;
  slug: string;
  bank_type: BloodBankType | null;
  phone: string;
  emergency_phone: string | null;
  hotline: string | null;
  whatsapp: string | null;
  email: string | null;
  facebook_page: string | null;
  address_en: string;
  address_bn: string | null;
  upazila_id: number | null;
  latitude: number | null;
  longitude: number | null;
  affiliated_hospital_id: string | null;
  affiliated_hospital_name: string | null;
  operating_hours: OperatingHours | null;
  available_24_7: boolean;
  has_a_positive: boolean;
  has_a_negative: boolean;
  has_b_positive: boolean;
  has_b_negative: boolean;
  has_ab_positive: boolean;
  has_ab_negative: boolean;
  has_o_positive: boolean;
  has_o_negative: boolean;
  accepts_donors: boolean;
  provides_blood: boolean;
  testing_services: string[] | null;
  donation_requirements_bn: string | null;
  donor_benefits_bn: string | null;
  price_per_bag: number | null;
  price_note_bn: string | null;
  data_source: string;
  source_url: string | null;
  is_verified: boolean;
  verification_date: string | null;
  status: string;
  view_count: number;
  report_count: number;
  created_at: string;
  updated_at: string;
};

export type BloodBankWithRelations = BloodBank & {
  upazila: Pick<Upazila, "id" | "slug" | "name_bn" | "name_en"> | null;
  affiliated_hospital: Pick<
    Hospital,
    "id" | "slug" | "name_bn" | "name_en"
  > | null;
};
