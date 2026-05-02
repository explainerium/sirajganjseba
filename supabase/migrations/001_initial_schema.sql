-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- Reference tables
CREATE TABLE specialties (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  icon TEXT,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE office_categories (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  icon TEXT,
  parent_id INTEGER REFERENCES office_categories(id),
  sort_order INTEGER DEFAULT 0
);

CREATE TABLE upazilas (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name_en TEXT NOT NULL,
  name_bn TEXT NOT NULL,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7)
);

-- Hospitals (must come before doctors due to FK)
CREATE TABLE hospitals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_en TEXT NOT NULL,
  name_bn TEXT,
  slug TEXT UNIQUE NOT NULL,
  type TEXT CHECK (type IN ('government', 'private', 'ngo', 'specialized', 'clinic', 'diagnostic')),
  address_en TEXT NOT NULL,
  address_bn TEXT,
  upazila_id INTEGER REFERENCES upazilas(id),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  phone TEXT,
  emergency_phone TEXT,
  alternate_phone TEXT,
  email TEXT,
  website TEXT,
  bed_count INTEGER,
  services TEXT[],
  specialties INTEGER[],
  open_24_hours BOOLEAN DEFAULT FALSE,
  operating_hours JSONB,
  photos TEXT[],
  data_source TEXT NOT NULL,
  source_url TEXT,
  google_place_id TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'active',
  view_count INTEGER DEFAULT 0,
  report_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_hospitals_type ON hospitals(type);
CREATE INDEX idx_hospitals_upazila ON hospitals(upazila_id);
CREATE INDEX idx_hospitals_name_trgm ON hospitals USING gin(name_en gin_trgm_ops);

-- Doctors
CREATE TABLE doctors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_en TEXT NOT NULL,
  name_bn TEXT,
  slug TEXT UNIQUE NOT NULL,
  qualifications TEXT[],
  bmdc_number TEXT,
  specialty_id INTEGER REFERENCES specialties(id),
  secondary_specialties INTEGER[],
  designation TEXT,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'unknown')),
  primary_hospital_id UUID REFERENCES hospitals(id),
  chambers JSONB DEFAULT '[]'::jsonb,
  phone TEXT,
  alternate_phone TEXT,
  whatsapp TEXT,
  email TEXT,
  profile_photo_url TEXT,
  upazila_id INTEGER REFERENCES upazilas(id),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  consultation_fee_min INTEGER,
  consultation_fee_max INTEGER,
  years_experience INTEGER,
  languages TEXT[] DEFAULT ARRAY['Bangla'],
  bio_en TEXT,
  bio_bn TEXT,
  data_source TEXT NOT NULL,
  source_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_date TIMESTAMPTZ,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending_review', 'flagged')),
  view_count INTEGER DEFAULT 0,
  report_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_doctors_specialty ON doctors(specialty_id);
CREATE INDEX idx_doctors_upazila ON doctors(upazila_id);
CREATE INDEX idx_doctors_status ON doctors(status);
CREATE INDEX idx_doctors_name_trgm ON doctors USING gin(name_en gin_trgm_ops);
CREATE INDEX idx_doctors_name_bn_trgm ON doctors USING gin(name_bn gin_trgm_ops);

-- Government offices
CREATE TABLE government_offices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_en TEXT NOT NULL,
  name_bn TEXT,
  slug TEXT UNIQUE NOT NULL,
  category_id INTEGER REFERENCES office_categories(id),
  address_en TEXT NOT NULL,
  address_bn TEXT,
  upazila_id INTEGER REFERENCES upazilas(id),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  phone TEXT,
  hotline TEXT,
  fax TEXT,
  email TEXT,
  website TEXT,
  operating_hours JSONB,
  weekly_off TEXT[] DEFAULT ARRAY['Friday', 'Saturday'],
  officer_in_charge TEXT,
  officer_designation TEXT,
  officer_contact TEXT,
  services_offered_en TEXT[],
  services_offered_bn TEXT[],
  documents_required_en TEXT,
  documents_required_bn TEXT,
  fees_info TEXT,
  data_source TEXT NOT NULL,
  source_url TEXT,
  status TEXT DEFAULT 'active',
  view_count INTEGER DEFAULT 0,
  report_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_gov_offices_category ON government_offices(category_id);
CREATE INDEX idx_gov_offices_upazila ON government_offices(upazila_id);

-- Emergency contacts
CREATE TABLE emergency_contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  service_type TEXT NOT NULL,
  name_en TEXT NOT NULL,
  name_bn TEXT,
  phone TEXT NOT NULL,
  alternate_phone TEXT,
  coverage_area_en TEXT,
  coverage_area_bn TEXT,
  available_24_7 BOOLEAN DEFAULT TRUE,
  available_hours TEXT,
  upazila_id INTEGER REFERENCES upazilas(id),
  is_national BOOLEAN DEFAULT FALSE,
  sort_order INTEGER DEFAULT 0,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_emergency_type ON emergency_contacts(service_type);
CREATE INDEX idx_emergency_upazila ON emergency_contacts(upazila_id);

-- User reports
CREATE TABLE user_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('doctor', 'hospital', 'gov_office', 'emergency')),
  entity_id UUID NOT NULL,
  issue_type TEXT NOT NULL CHECK (issue_type IN ('wrong_phone', 'wrong_address', 'doctor_moved', 'closed_permanently', 'wrong_hours', 'wrong_fee', 'other')),
  description TEXT,
  correct_info TEXT,
  reporter_phone TEXT,
  reporter_name TEXT,
  ip_address INET,
  user_agent TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'resolved', 'rejected')),
  resolved_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_reports_status ON user_reports(status);
CREATE INDEX idx_reports_entity ON user_reports(entity_type, entity_id);

-- Search logs
CREATE TABLE search_logs (
  id BIGSERIAL PRIMARY KEY,
  query TEXT NOT NULL,
  results_count INTEGER,
  clicked_entity_type TEXT,
  clicked_entity_id UUID,
  session_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_search_logs_query ON search_logs(query);
CREATE INDEX idx_search_logs_date ON search_logs(created_at);

-- Auto-update trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_doctors_updated_at BEFORE UPDATE ON doctors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_hospitals_updated_at BEFORE UPDATE ON hospitals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_gov_offices_updated_at BEFORE UPDATE ON government_offices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security
ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE hospitals ENABLE ROW LEVEL SECURITY;
ALTER TABLE government_offices ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read active doctors" ON doctors
  FOR SELECT USING (status = 'active');
CREATE POLICY "Public can read active hospitals" ON hospitals
  FOR SELECT USING (status = 'active');
CREATE POLICY "Public can read active gov offices" ON government_offices
  FOR SELECT USING (status = 'active');
CREATE POLICY "Public can read emergency" ON emergency_contacts
  FOR SELECT USING (status = 'active');
CREATE POLICY "Anyone can insert reports" ON user_reports
  FOR INSERT WITH CHECK (true);
