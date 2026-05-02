-- ==============================================================
-- 008_utility_services.sql
--
-- Utility services table (electricity, water, gas, internet).
-- Mirrors the pattern of doctors/hospitals/government_offices:
--  * Public SELECT where status='active'
--  * editors+ can insert/update, admins+ can delete
--  * Indexed for name search + type/upazila filters
--
-- Also extends user_reports to accept 'utility' entity_type.
-- ==============================================================

CREATE TABLE utility_services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name_en TEXT NOT NULL,
  name_bn TEXT,
  slug TEXT UNIQUE NOT NULL,

  service_type TEXT NOT NULL
    CHECK (service_type IN ('electricity','water','gas','internet')),
  provider_type TEXT
    CHECK (provider_type IN ('government','private','cooperative')),

  address_en TEXT NOT NULL,
  address_bn TEXT,
  upazila_id INTEGER REFERENCES upazilas(id),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),

  phone TEXT,
  hotline TEXT,
  complaint_number TEXT,
  emergency_phone TEXT,
  whatsapp TEXT,
  email TEXT,
  website TEXT,

  operating_hours JSONB,
  available_24_7 BOOLEAN DEFAULT FALSE,

  complaint_procedure_bn TEXT,
  required_documents_bn TEXT[],
  bill_payment_methods TEXT[],

  service_area_bn TEXT,
  service_area_en TEXT,

  officer_in_charge TEXT,
  officer_designation TEXT,
  officer_contact TEXT,

  data_source TEXT NOT NULL,
  source_url TEXT,

  is_verified BOOLEAN DEFAULT FALSE,
  verification_date TIMESTAMPTZ,
  status TEXT DEFAULT 'active',
  view_count INTEGER DEFAULT 0,
  report_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_utilities_type ON utility_services(service_type);
CREATE INDEX idx_utilities_provider ON utility_services(provider_type);
CREATE INDEX idx_utilities_upazila ON utility_services(upazila_id);
CREATE INDEX idx_utilities_status ON utility_services(status);
CREATE INDEX idx_utilities_name_trgm ON utility_services USING gin(name_en gin_trgm_ops);
CREATE INDEX idx_utilities_name_bn_trgm ON utility_services USING gin(name_bn gin_trgm_ops);

CREATE TRIGGER update_utilities_updated_at BEFORE UPDATE ON utility_services
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RLS
ALTER TABLE utility_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read active utilities" ON utility_services
  FOR SELECT USING (status = 'active');

CREATE POLICY "Editors+ insert utilities" ON utility_services
  FOR INSERT WITH CHECK (is_editor_or_above());

CREATE POLICY "Editors+ update utilities" ON utility_services
  FOR UPDATE USING (is_editor_or_above());

CREATE POLICY "Admins+ delete utilities" ON utility_services
  FOR DELETE USING (is_admin_or_above());


-- Extend user_reports to accept 'utility'
ALTER TABLE user_reports DROP CONSTRAINT IF EXISTS user_reports_entity_type_check;
ALTER TABLE user_reports
  ADD CONSTRAINT user_reports_entity_type_check
  CHECK (entity_type IN ('doctor','hospital','gov_office','emergency','utility'));
