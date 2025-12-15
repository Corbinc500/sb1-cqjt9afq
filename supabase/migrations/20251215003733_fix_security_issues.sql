/*
  # Fix Security Issues

  ## Changes Made

  1. **Remove Unused Indexes**
     - Drop `idx_skis_slug` (redundant - slug column already has unique constraint with index)
     - Drop `idx_suggestions_status` (reported as unused)

  2. **Add RLS Policies for admin_users Table**
     - The admin_users table has RLS enabled but no policies
     - Add explicit deny policy for anon and authenticated roles
     - Service role bypasses RLS by default and has full access
     - This ensures admin data is never accidentally exposed

  3. **Fix Function Search Path Vulnerability**
     - Update `update_updated_at_column()` function to use immutable search_path
     - Set explicit search_path to prevent SQL injection vulnerabilities
     - Use SECURITY DEFINER with locked-down search_path for safety

  ## Security Notes
  - All admin operations must use service role client (already implemented in admin-server.ts)
  - Service role bypasses RLS, so it maintains full access to admin_users
  - Regular users (anon/authenticated) are explicitly denied access to admin_users
*/

-- 1. Drop unused indexes
DROP INDEX IF EXISTS idx_skis_slug;
DROP INDEX IF EXISTS idx_suggestions_status;

-- 2. Add RLS policies for admin_users table
-- Explicitly deny access to anon and authenticated users
-- Service role bypasses RLS and maintains full access
CREATE POLICY "Deny all access to admin_users for regular users"
  ON admin_users
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- 3. Fix function search_path vulnerability
-- Drop triggers first, then function, then recreate with secure settings
DROP TRIGGER IF EXISTS update_skis_updated_at ON skis;
DROP TRIGGER IF EXISTS update_suggestions_updated_at ON suggestions;
DROP FUNCTION IF EXISTS update_updated_at_column();

-- Recreate function with secure search_path
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER 
SECURITY DEFINER
SET search_path = pg_catalog, public
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Recreate triggers
CREATE TRIGGER update_skis_updated_at 
  BEFORE UPDATE ON skis
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suggestions_updated_at 
  BEFORE UPDATE ON suggestions
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();
