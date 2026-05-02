-- ==============================================================
-- 007_admin_system.sql
--
-- Multi-role admin system: 5 roles, RLS, invitations, activity log.
-- After running this migration, sign up via /admin/login, then run
-- the bootstrap SQL at the bottom of this file (commented) to
-- promote yourself to super_admin.
-- ==============================================================

-- Drop any legacy admin table
DROP TABLE IF EXISTS admin_users CASCADE;

-- Roles enum
DO $$ BEGIN
  CREATE TYPE admin_role AS ENUM ('super_admin','admin','editor','moderator','viewer');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Admin users (mirrors auth.users)
CREATE TABLE admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  role admin_role NOT NULL DEFAULT 'viewer',
  is_active BOOLEAN DEFAULT TRUE,
  invited_by UUID REFERENCES admin_users(id),
  invitation_accepted_at TIMESTAMPTZ,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_admin_users_role ON admin_users(role);
CREATE INDEX idx_admin_users_active ON admin_users(is_active);

-- Invitations
CREATE TABLE admin_invitations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT NOT NULL,
  role admin_role NOT NULL,
  message TEXT,
  invited_by UUID NOT NULL REFERENCES admin_users(id),
  invitation_token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(32), 'hex'),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_invitations_token ON admin_invitations(invitation_token);
CREATE INDEX idx_invitations_email ON admin_invitations(email);

-- Activity log
CREATE TABLE admin_activity_log (
  id BIGSERIAL PRIMARY KEY,
  admin_id UUID REFERENCES admin_users(id),
  admin_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  entity_name TEXT,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activity_admin ON admin_activity_log(admin_id);
CREATE INDEX idx_activity_created ON admin_activity_log(created_at DESC);
CREATE INDEX idx_activity_entity ON admin_activity_log(entity_type, entity_id);

-- ---------- HELPER FUNCTIONS ----------

CREATE OR REPLACE FUNCTION has_admin_role(required_roles admin_role[])
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users
    WHERE id = auth.uid()
      AND is_active = true
      AND role = ANY(required_roles)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_editor_or_above()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN has_admin_role(ARRAY['super_admin','admin','editor']::admin_role[]);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_admin_or_above()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN has_admin_role(ARRAY['super_admin','admin']::admin_role[]);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN has_admin_role(ARRAY['super_admin']::admin_role[]);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Invitation acceptance: runs as owner so the brand-new admin can
-- insert their own admin_users row without yet having a role.
CREATE OR REPLACE FUNCTION accept_admin_invitation(
  p_token TEXT,
  p_full_name TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL
)
RETURNS admin_users AS $$
DECLARE
  v_invitation admin_invitations%ROWTYPE;
  v_user_email TEXT;
  v_new_admin admin_users;
BEGIN
  -- Fetch the invitation
  SELECT * INTO v_invitation
    FROM admin_invitations
   WHERE invitation_token = p_token;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid invitation token' USING ERRCODE = 'P0001';
  END IF;
  IF v_invitation.accepted_at IS NOT NULL THEN
    RAISE EXCEPTION 'Invitation already accepted' USING ERRCODE = 'P0001';
  END IF;
  IF v_invitation.expires_at < NOW() THEN
    RAISE EXCEPTION 'Invitation expired' USING ERRCODE = 'P0001';
  END IF;

  -- Get the email of the caller
  SELECT email INTO v_user_email FROM auth.users WHERE id = auth.uid();
  IF v_user_email IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = 'P0001';
  END IF;
  IF LOWER(v_user_email) <> LOWER(v_invitation.email) THEN
    RAISE EXCEPTION 'Invitation email does not match signed-in account' USING ERRCODE = 'P0001';
  END IF;

  -- Prevent duplicate
  IF EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()) THEN
    RAISE EXCEPTION 'User is already an admin' USING ERRCODE = 'P0001';
  END IF;

  -- Create admin row
  INSERT INTO admin_users (id, email, full_name, phone, role, invited_by, invitation_accepted_at, is_active)
    VALUES (auth.uid(), v_user_email, p_full_name, p_phone, v_invitation.role, v_invitation.invited_by, NOW(), TRUE)
    RETURNING * INTO v_new_admin;

  -- Mark invitation accepted
  UPDATE admin_invitations SET accepted_at = NOW() WHERE id = v_invitation.id;

  RETURN v_new_admin;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION accept_admin_invitation(TEXT, TEXT, TEXT) TO authenticated;

-- Public-safe lookup: returns just the email + role for a token, so the
-- accept-invite page can display who the invite is for before the user
-- signs in. Returns NULL if token missing / expired / already used.
CREATE OR REPLACE FUNCTION get_invitation_preview(p_token TEXT)
RETURNS TABLE (email TEXT, role admin_role, expires_at TIMESTAMPTZ) AS $$
BEGIN
  RETURN QUERY
  SELECT i.email, i.role, i.expires_at
    FROM admin_invitations i
   WHERE i.invitation_token = p_token
     AND i.accepted_at IS NULL
     AND i.expires_at > NOW();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

GRANT EXECUTE ON FUNCTION get_invitation_preview(TEXT) TO anon, authenticated;

-- ---------- RLS ----------

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_activity_log ENABLE ROW LEVEL SECURITY;

-- admin_users: any admin can read the list
CREATE POLICY "Admins can read admin users" ON admin_users
  FOR SELECT USING (
    has_admin_role(ARRAY['super_admin','admin','editor','moderator','viewer']::admin_role[])
  );

-- Super admins can directly insert/update/delete admin rows
CREATE POLICY "Super admins insert admin users" ON admin_users
  FOR INSERT WITH CHECK (is_super_admin());

CREATE POLICY "Super admins update admin users" ON admin_users
  FOR UPDATE USING (is_super_admin());

CREATE POLICY "Super admins delete admin users" ON admin_users
  FOR DELETE USING (is_super_admin());

-- Any admin can update their own profile (name, phone, etc.)
CREATE POLICY "Admins update own profile" ON admin_users
  FOR UPDATE USING (id = auth.uid()) WITH CHECK (id = auth.uid());

-- Invitations
CREATE POLICY "Admins read invitations" ON admin_invitations
  FOR SELECT USING (is_admin_or_above());

CREATE POLICY "Admins insert invitations" ON admin_invitations
  FOR INSERT WITH CHECK (is_admin_or_above());

CREATE POLICY "Admins update invitations" ON admin_invitations
  FOR UPDATE USING (is_admin_or_above());

CREATE POLICY "Admins delete invitations" ON admin_invitations
  FOR DELETE USING (is_admin_or_above());

-- Activity log: any admin can read; any admin can insert their own row
CREATE POLICY "Admins read activity log" ON admin_activity_log
  FOR SELECT USING (
    has_admin_role(ARRAY['super_admin','admin','editor','moderator','viewer']::admin_role[])
  );

CREATE POLICY "Admins insert activity log" ON admin_activity_log
  FOR INSERT WITH CHECK (
    admin_id = auth.uid() AND
    has_admin_role(ARRAY['super_admin','admin','editor','moderator','viewer']::admin_role[])
  );

-- ---------- CORE-TABLE ADMIN POLICIES ----------

-- Replace any legacy admin-everything policies before installing the tiered ones
DROP POLICY IF EXISTS "Admins can do everything on doctors" ON doctors;
DROP POLICY IF EXISTS "Admins can do everything on hospitals" ON hospitals;
DROP POLICY IF EXISTS "Admins can do everything on gov_offices" ON government_offices;
DROP POLICY IF EXISTS "Admins can read reports" ON user_reports;
DROP POLICY IF EXISTS "Admins can update reports" ON user_reports;

CREATE POLICY "Editors+ insert doctors" ON doctors FOR INSERT WITH CHECK (is_editor_or_above());
CREATE POLICY "Editors+ update doctors" ON doctors FOR UPDATE USING (is_editor_or_above());
CREATE POLICY "Admins+ delete doctors" ON doctors FOR DELETE USING (is_admin_or_above());

CREATE POLICY "Editors+ insert hospitals" ON hospitals FOR INSERT WITH CHECK (is_editor_or_above());
CREATE POLICY "Editors+ update hospitals" ON hospitals FOR UPDATE USING (is_editor_or_above());
CREATE POLICY "Admins+ delete hospitals" ON hospitals FOR DELETE USING (is_admin_or_above());

CREATE POLICY "Editors+ insert gov_offices" ON government_offices FOR INSERT WITH CHECK (is_editor_or_above());
CREATE POLICY "Editors+ update gov_offices" ON government_offices FOR UPDATE USING (is_editor_or_above());
CREATE POLICY "Admins+ delete gov_offices" ON government_offices FOR DELETE USING (is_admin_or_above());

CREATE POLICY "Moderators+ read reports" ON user_reports
  FOR SELECT USING (has_admin_role(ARRAY['super_admin','admin','moderator']::admin_role[]));
CREATE POLICY "Moderators+ update reports" ON user_reports
  FOR UPDATE USING (has_admin_role(ARRAY['super_admin','admin','moderator']::admin_role[]));

-- ---------- TRIGGERS ----------

CREATE TRIGGER update_admin_users_updated_at BEFORE UPDATE ON admin_users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ==============================================================
-- BOOTSTRAP
-- After running this migration AND signing up via /admin/login,
-- run the block below (replace with your email) to grant yourself
-- super_admin. This is the ONLY time you'll need to touch the DB
-- directly; from then on, invitations manage admins.
-- ==============================================================
--
--  INSERT INTO admin_users (id, email, full_name, role, is_active, invitation_accepted_at)
--  SELECT id, email, 'Najir Hossain', 'super_admin', true, NOW()
--    FROM auth.users WHERE email = 'YOUR_EMAIL@example.com';
