-- ==============================================================
-- 015_default_admin_data.sql
--
-- Seeds default site_settings, navigation_menus, navigation_items
-- and homepage page_sections so the admin UI has data to manage
-- and the public site renders the same shape it had before
-- (DB-driven menus + sections take over from constants.ts).
--
-- Idempotent via ON CONFLICT clauses.
-- ==============================================================


-- ====================== site_settings ======================

INSERT INTO site_settings
  (setting_key, setting_value, setting_type, category, label_bn, label_en, description_bn, is_public, display_order)
VALUES
  ('site_name_bn', '"সিরাজগঞ্জ সেবা"', 'text', 'general', 'সাইটের নাম (বাংলা)', 'Site Name (Bangla)', 'হেডারে দেখানো সাইটের নাম', TRUE, 1),
  ('site_name_en', '"Sirajganj Seba"', 'text', 'general', 'সাইটের নাম (ইংরেজি)', 'Site Name (English)', 'English site name', TRUE, 2),
  ('site_tagline_bn', '"সিরাজগঞ্জের সকল সেবা এক জায়গায়"', 'text', 'general', 'ট্যাগলাইন (বাংলা)', 'Tagline', 'হোমপেজে দেখানো', TRUE, 3),
  ('site_tagline_en', '"All Sirajganj services in one place"', 'text', 'general', 'ট্যাগলাইন (ইংরেজি)', 'Tagline (English)', '', TRUE, 4),

  ('contact_email', '"mdnajirhossain655@gmail.com"', 'text', 'contact', 'যোগাযোগ ইমেইল', 'Contact Email', '', TRUE, 1),
  ('contact_phone', '""', 'text', 'contact', 'যোগাযোগ ফোন', 'Contact Phone', '', TRUE, 2),

  ('emergency_hotline', '"999"', 'text', 'emergency', 'প্রধান জরুরি নম্বর', 'Primary Emergency Number', 'হোমপেজে দেখানো জরুরি নম্বর', TRUE, 1),
  ('ambulance_number', '"199"', 'text', 'emergency', 'অ্যাম্বুলেন্স নম্বর', 'Ambulance Number', '', TRUE, 2),
  ('fire_number', '"102"', 'text', 'emergency', 'ফায়ার সার্ভিস নম্বর', 'Fire Number', '', TRUE, 3),

  ('footer_copyright', '"© 2026 সিরাজগঞ্জ সেবা"', 'text', 'footer', 'ফুটার কপিরাইট', 'Footer Copyright', '', TRUE, 1),
  ('footer_about', '"একটি জনসেবামূলক প্ল্যাটফর্ম"', 'text', 'footer', 'ফুটার সম্পর্কে', 'Footer About', '', TRUE, 2),

  ('maintenance_mode', 'false', 'boolean', 'system', 'মেইনটেন্যান্স মোড', 'Maintenance Mode', 'চালু করলে সাইট মেইনটেন্যান্স পেজ দেখাবে', FALSE, 1),
  ('maintenance_message', '"আমরা শীঘ্রই ফিরছি!"', 'text', 'system', 'মেইনটেন্যান্স মেসেজ', 'Maintenance Message', '', TRUE, 2),
  ('analytics_id', '""', 'text', 'system', 'Google Analytics ID', 'GA ID', 'GA-XXXXXX format', FALSE, 3),

  ('show_trust_indicators', 'true', 'boolean', 'homepage', 'বিশ্বস্ততা সূচক দেখান', 'Show Trust Indicators', '', TRUE, 1),

  ('facebook_url', '""', 'text', 'social', 'Facebook URL', 'Facebook URL', '', TRUE, 1),
  ('youtube_url', '""', 'text', 'social', 'YouTube URL', 'YouTube URL', '', TRUE, 2)
ON CONFLICT (setting_key) DO NOTHING;


-- ====================== navigation_menus ======================

INSERT INTO navigation_menus (menu_key, name_bn, name_en, location, is_active) VALUES
  ('header_main', 'প্রধান হেডার মেনু', 'Main Header', 'header', TRUE),
  ('mobile_bottom', 'মোবাইল বটম নেভিগেশন', 'Mobile Bottom Nav', 'mobile_bottom', TRUE),
  ('footer_links', 'ফুটার লিংক', 'Footer Links', 'footer', TRUE),
  ('footer_info', 'ফুটার তথ্য', 'Footer Info', 'footer', TRUE)
ON CONFLICT (menu_key) DO NOTHING;


-- ====================== navigation_items ======================
-- Keyed off (menu_id, url, label_bn) to be re-runnable. Since there's
-- no unique constraint on those, we delete + re-insert on conflict
-- via a staging approach: delete any rows from these menus first, then
-- insert. Wrapped in a DO block so the migration is still idempotent.

DO $$
DECLARE
  v_header_main INTEGER;
  v_mobile_bottom INTEGER;
  v_footer_links INTEGER;
  v_footer_info INTEGER;
BEGIN
  SELECT id INTO v_header_main FROM navigation_menus WHERE menu_key='header_main';
  SELECT id INTO v_mobile_bottom FROM navigation_menus WHERE menu_key='mobile_bottom';
  SELECT id INTO v_footer_links FROM navigation_menus WHERE menu_key='footer_links';
  SELECT id INTO v_footer_info FROM navigation_menus WHERE menu_key='footer_info';

  -- Skip if items already exist for any of these menus (idempotency)
  IF EXISTS (
    SELECT 1 FROM navigation_items
    WHERE menu_id IN (v_header_main, v_mobile_bottom, v_footer_links, v_footer_info)
  ) THEN
    RAISE NOTICE 'navigation_items already seeded — skipping';
    RETURN;
  END IF;

  INSERT INTO navigation_items (menu_id, label_bn, label_en, url, icon, display_order) VALUES
    -- Header
    (v_header_main, 'হোম', 'Home', '/', 'Home', 1),
    (v_header_main, 'ডাক্তার', 'Doctors', '/doctors', 'Stethoscope', 2),
    (v_header_main, 'হাসপাতাল', 'Hospitals', '/hospitals', 'Hospital', 3),
    (v_header_main, 'সরকারি অফিস', 'Gov Offices', '/gov-offices', 'Landmark', 4),
    (v_header_main, 'ইউটিলিটি', 'Utilities', '/utilities', 'Zap', 5),
    (v_header_main, 'জরুরি', 'Emergency', '/emergency', 'Siren', 6),

    -- Mobile bottom
    (v_mobile_bottom, 'হোম', 'Home', '/', 'Home', 1),
    (v_mobile_bottom, 'ডাক্তার', 'Doctors', '/doctors', 'Stethoscope', 2),
    (v_mobile_bottom, 'খুঁজুন', 'Search', '/search', 'Search', 3),
    (v_mobile_bottom, 'ইউটিলিটি', 'Utilities', '/utilities', 'Zap', 4),
    (v_mobile_bottom, 'জরুরি', 'Emergency', '/emergency', 'Siren', 5),

    -- Footer (quick links)
    (v_footer_links, 'হোম', 'Home', '/', NULL, 1),
    (v_footer_links, 'ডাক্তার', 'Doctors', '/doctors', NULL, 2),
    (v_footer_links, 'হাসপাতাল', 'Hospitals', '/hospitals', NULL, 3),
    (v_footer_links, 'সরকারি অফিস', 'Gov Offices', '/gov-offices', NULL, 4),
    (v_footer_links, 'ইউটিলিটি', 'Utilities', '/utilities', NULL, 5),
    (v_footer_links, 'জরুরি', 'Emergency', '/emergency', NULL, 6),
    (v_footer_links, 'অ্যাম্বুলেন্স সেবা', 'Ambulance', '/ambulance', NULL, 7),
    (v_footer_links, 'রক্ত সংগ্রহ', 'Blood Banks', '/blood-banks', NULL, 8),

    -- Footer (info)
    (v_footer_info, 'আমাদের সম্পর্কে', 'About Us', '/about', NULL, 1),
    (v_footer_info, 'তথ্য সংশোধন', 'Report', '/report', NULL, 2),
    (v_footer_info, 'যোগাযোগ', 'Contact', '/about#contact', NULL, 3);
END $$;


-- ====================== page_sections (homepage) ======================

INSERT INTO page_sections (page_key, section_key, section_label_bn, section_label_en, is_visible, display_order, custom_settings)
VALUES
  ('homepage', 'hero', 'হিরো সেকশন', 'Hero', TRUE, 1, '{}'::jsonb),
  ('homepage', 'critical_emergency_grid', 'গুরুত্বপূর্ণ জরুরি গ্রিড', 'Critical Emergency Grid', TRUE, 2, '{}'::jsonb),
  ('homepage', 'category_cards', 'ক্যাটাগরি কার্ড', 'Category Cards', TRUE, 3, '{}'::jsonb),
  ('homepage', 'specialties', 'বিশেষজ্ঞ গ্রিড', 'Specialty Grid', TRUE, 4, '{}'::jsonb),
  ('homepage', 'emergency_numbers', 'জরুরি নম্বরসমূহ', 'Emergency Numbers', TRUE, 5, '{}'::jsonb),
  ('homepage', 'utility_hotlines', 'ইউটিলিটি হটলাইন', 'Utility Hotlines', TRUE, 6, '{}'::jsonb),
  ('homepage', 'how_it_works', 'কিভাবে ব্যবহার করবেন', 'How It Works', TRUE, 7, '{}'::jsonb),
  ('homepage', 'report_cta', 'রিপোর্ট CTA', 'Report CTA', TRUE, 8, '{}'::jsonb)
ON CONFLICT (page_key, section_key) DO NOTHING;
