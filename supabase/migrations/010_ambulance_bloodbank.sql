-- ==============================================================
-- 010_ambulance_bloodbank.sql
--
-- Adds two new entity tables:
--  * ambulance_services
--  * blood_banks
-- Mirrors the doctors/hospitals/utility_services pattern:
--  * Public SELECT where status='active'
--  * editors+ insert/update, admins+ delete
--  * trgm indexes on name_en/name_bn for autocomplete
--
-- Also extends user_reports.entity_type to accept the two new
-- types so the public report form can target them.
-- ==============================================================

-- ====================== AMBULANCE ======================

CREATE TABLE ambulance_services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_en TEXT NOT NULL,
  name_bn TEXT,
  slug TEXT UNIQUE NOT NULL,

  service_type TEXT NOT NULL
    CHECK (service_type IN ('government','private','hospital_affiliated','ngo')),
  ambulance_category TEXT
    CHECK (ambulance_category IN ('basic','ac','icu','icu_ac','freezing')),

  primary_phone TEXT NOT NULL,
  alternate_phone TEXT,
  whatsapp TEXT,

  affiliated_hospital_id UUID REFERENCES hospitals(id),
  affiliated_hospital_name TEXT,

  base_address_en TEXT,
  base_address_bn TEXT,
  upazila_id INTEGER REFERENCES upazilas(id),
  coverage_area_bn TEXT,
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),

  available_24_7 BOOLEAN DEFAULT TRUE,
  operating_hours JSONB,
  price_range_min INTEGER,
  price_range_max INTEGER,
  price_note_bn TEXT,

  has_oxygen BOOLEAN DEFAULT FALSE,
  has_ventilator BOOLEAN DEFAULT FALSE,
  has_defibrillator BOOLEAN DEFAULT FALSE,
  has_ac BOOLEAN DEFAULT FALSE,
  has_freezing BOOLEAN DEFAULT FALSE,
  trained_staff BOOLEAN DEFAULT TRUE,

  response_time_minutes INTEGER,
  covers_long_distance BOOLEAN DEFAULT FALSE,

  data_source TEXT NOT NULL DEFAULT 'manual',
  source_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_date TIMESTAMPTZ,
  status TEXT DEFAULT 'active'
    CHECK (status IN ('active','inactive','pending_review','flagged')),
  view_count INTEGER DEFAULT 0,
  report_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ambulance_type ON ambulance_services(service_type);
CREATE INDEX idx_ambulance_category ON ambulance_services(ambulance_category);
CREATE INDEX idx_ambulance_upazila ON ambulance_services(upazila_id);
CREATE INDEX idx_ambulance_24_7 ON ambulance_services(available_24_7);
CREATE INDEX idx_ambulance_status ON ambulance_services(status);
CREATE INDEX idx_ambulance_name_trgm ON ambulance_services USING gin(name_en gin_trgm_ops);
CREATE INDEX idx_ambulance_name_bn_trgm ON ambulance_services USING gin(name_bn gin_trgm_ops);

CREATE TRIGGER update_ambulance_updated_at BEFORE UPDATE ON ambulance_services
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE ambulance_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read active ambulance" ON ambulance_services
  FOR SELECT USING (status = 'active');
CREATE POLICY "Editors+ insert ambulance" ON ambulance_services
  FOR INSERT WITH CHECK (is_editor_or_above());
CREATE POLICY "Editors+ update ambulance" ON ambulance_services
  FOR UPDATE USING (is_editor_or_above());
CREATE POLICY "Admins+ delete ambulance" ON ambulance_services
  FOR DELETE USING (is_admin_or_above());


-- ====================== BLOOD BANKS ======================

CREATE TABLE blood_banks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_en TEXT NOT NULL,
  name_bn TEXT,
  slug TEXT UNIQUE NOT NULL,

  bank_type TEXT
    CHECK (bank_type IN ('government','private','hospital_affiliated','ngo','voluntary_org')),

  phone TEXT NOT NULL,
  emergency_phone TEXT,
  hotline TEXT,
  whatsapp TEXT,
  email TEXT,
  facebook_page TEXT,

  address_en TEXT NOT NULL,
  address_bn TEXT,
  upazila_id INTEGER REFERENCES upazilas(id),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),

  affiliated_hospital_id UUID REFERENCES hospitals(id),
  affiliated_hospital_name TEXT,

  operating_hours JSONB,
  available_24_7 BOOLEAN DEFAULT FALSE,

  has_a_positive BOOLEAN DEFAULT TRUE,
  has_a_negative BOOLEAN DEFAULT FALSE,
  has_b_positive BOOLEAN DEFAULT TRUE,
  has_b_negative BOOLEAN DEFAULT FALSE,
  has_ab_positive BOOLEAN DEFAULT TRUE,
  has_ab_negative BOOLEAN DEFAULT FALSE,
  has_o_positive BOOLEAN DEFAULT TRUE,
  has_o_negative BOOLEAN DEFAULT FALSE,

  accepts_donors BOOLEAN DEFAULT TRUE,
  provides_blood BOOLEAN DEFAULT TRUE,
  testing_services TEXT[],
  donation_requirements_bn TEXT,
  donor_benefits_bn TEXT,

  price_per_bag INTEGER,
  price_note_bn TEXT,

  data_source TEXT NOT NULL DEFAULT 'manual',
  source_url TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  verification_date TIMESTAMPTZ,
  status TEXT DEFAULT 'active'
    CHECK (status IN ('active','inactive','pending_review','flagged')),
  view_count INTEGER DEFAULT 0,
  report_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_bloodbanks_type ON blood_banks(bank_type);
CREATE INDEX idx_bloodbanks_upazila ON blood_banks(upazila_id);
CREATE INDEX idx_bloodbanks_24_7 ON blood_banks(available_24_7);
CREATE INDEX idx_bloodbanks_status ON blood_banks(status);
CREATE INDEX idx_bloodbanks_name_trgm ON blood_banks USING gin(name_en gin_trgm_ops);
CREATE INDEX idx_bloodbanks_name_bn_trgm ON blood_banks USING gin(name_bn gin_trgm_ops);

CREATE TRIGGER update_bloodbanks_updated_at BEFORE UPDATE ON blood_banks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE blood_banks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read active blood banks" ON blood_banks
  FOR SELECT USING (status = 'active');
CREATE POLICY "Editors+ insert blood banks" ON blood_banks
  FOR INSERT WITH CHECK (is_editor_or_above());
CREATE POLICY "Editors+ update blood banks" ON blood_banks
  FOR UPDATE USING (is_editor_or_above());
CREATE POLICY "Admins+ delete blood banks" ON blood_banks
  FOR DELETE USING (is_admin_or_above());


-- ====================== user_reports ======================
-- Re-write the entity_type CHECK constraint so the public report
-- form can target ambulance and blood_bank entities. Keep prior
-- types so existing rows + utility chunk continue to work.

ALTER TABLE user_reports DROP CONSTRAINT IF EXISTS user_reports_entity_type_check;
ALTER TABLE user_reports
  ADD CONSTRAINT user_reports_entity_type_check
  CHECK (entity_type IN (
    'doctor','hospital','gov_office','emergency','utility',
    'ambulance','blood_bank'
  ));
