-- ==============================================================
-- 014_admin_settings.sql
--
-- Admin-managed site configuration:
--   * site_settings    — flat key/value/JSONB store, categorised
--   * navigation_menus + navigation_items — DB-driven menus
--   * page_sections    — visibility + order per page section
--
-- Public read scoped via RLS:
--   * site_settings.is_public = true
--   * navigation_menus.is_active = true
--   * navigation_items.is_visible = true
--   * page_sections.is_visible = true
-- Admin writes restricted via is_admin_or_above().
-- ==============================================================


-- ====================== site_settings ======================

CREATE TABLE site_settings (
  id SERIAL PRIMARY KEY,
  setting_key TEXT UNIQUE NOT NULL,
  setting_value JSONB NOT NULL,
  setting_type TEXT NOT NULL
    CHECK (setting_type IN ('text','number','boolean','json','array','image_url')),
  category TEXT NOT NULL DEFAULT 'general',
  label_bn TEXT NOT NULL,
  label_en TEXT,
  description_bn TEXT,
  is_public BOOLEAN DEFAULT TRUE,
  display_order INTEGER DEFAULT 0,
  updated_by UUID REFERENCES admin_users(id),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_site_settings_category ON site_settings(category);
CREATE INDEX idx_site_settings_public ON site_settings(is_public);

CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read public settings" ON site_settings
  FOR SELECT USING (is_public = TRUE);
CREATE POLICY "Admins+ manage settings" ON site_settings
  FOR ALL USING (is_admin_or_above());


-- ====================== navigation_menus ======================

CREATE TABLE navigation_menus (
  id SERIAL PRIMARY KEY,
  menu_key TEXT UNIQUE NOT NULL,
  name_bn TEXT NOT NULL,
  name_en TEXT,
  location TEXT NOT NULL
    CHECK (location IN ('header','footer','mobile_bottom','sidebar')),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE navigation_menus ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read active menus" ON navigation_menus
  FOR SELECT USING (is_active = TRUE);
CREATE POLICY "Admins+ manage menus" ON navigation_menus
  FOR ALL USING (is_admin_or_above());


-- ====================== navigation_items ======================

CREATE TABLE navigation_items (
  id SERIAL PRIMARY KEY,
  menu_id INTEGER REFERENCES navigation_menus(id) ON DELETE CASCADE,
  parent_id INTEGER REFERENCES navigation_items(id) ON DELETE CASCADE,
  label_bn TEXT NOT NULL,
  label_en TEXT,
  url TEXT NOT NULL,
  icon TEXT,
  open_in_new_tab BOOLEAN DEFAULT FALSE,
  is_visible BOOLEAN DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  required_role TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_nav_items_menu ON navigation_items(menu_id);
CREATE INDEX idx_nav_items_parent ON navigation_items(parent_id);
CREATE INDEX idx_nav_items_order ON navigation_items(display_order);

CREATE TRIGGER update_nav_items_updated_at BEFORE UPDATE ON navigation_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE navigation_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read visible nav items" ON navigation_items
  FOR SELECT USING (is_visible = TRUE);
CREATE POLICY "Admins+ manage nav items" ON navigation_items
  FOR ALL USING (is_admin_or_above());


-- ====================== page_sections ======================

CREATE TABLE page_sections (
  id SERIAL PRIMARY KEY,
  page_key TEXT NOT NULL,
  section_key TEXT NOT NULL,
  section_label_bn TEXT NOT NULL,
  section_label_en TEXT,
  is_visible BOOLEAN DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  custom_settings JSONB DEFAULT '{}',
  updated_by UUID REFERENCES admin_users(id),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(page_key, section_key)
);

CREATE INDEX idx_page_sections_page ON page_sections(page_key);

CREATE TRIGGER update_page_sections_updated_at BEFORE UPDATE ON page_sections
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE page_sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read visible sections" ON page_sections
  FOR SELECT USING (is_visible = TRUE);
CREATE POLICY "Admins+ manage sections" ON page_sections
  FOR ALL USING (is_admin_or_above());
