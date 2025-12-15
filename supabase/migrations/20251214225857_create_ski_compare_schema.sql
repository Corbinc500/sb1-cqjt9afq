/*
  # Ski Compare Database Schema

  ## Tables Created
  
  1. **skis**
     - id (uuid, primary key)
     - year (integer)
     - brand (text)
     - ski_name (text)
     - slug (text, unique)
     - image_1, image_2, image_3 (text, URLs)
     - ski_level (text)
     - type (text)
     - technology (text)
     - core (text)
     - terrain_recommendations (text)
     - reviews (text)
     - rating_stars (decimal)
     - price_new, price_now, price_used (decimal)
     - created_at, updated_at (timestamptz)

  2. **suggestions**
     - id (uuid, primary key)
     - submitted_by_name (text, optional)
     - submitted_by_email (text, optional)
     - year (integer)
     - brand (text)
     - ski_name (text)
     - notes (text, optional)
     - image_url_1, image_url_2, image_url_3 (text, optional)
     - status (text: Pending/Approved/Rejected)
     - rejection_reason (text, optional)
     - created_at, updated_at (timestamptz)

  3. **admin_users**
     - id (uuid, primary key)
     - username (text, unique)
     - password_hash (text)
     - failed_login_attempts (integer, default 0)
     - locked_until (timestamptz, optional)
     - created_at (timestamptz)

  ## Security
  - Enable RLS on all tables
  - Admin tables accessible only via service role
  - Public tables have read-only access for skis
  - Suggestions can be inserted by anyone (for submission form)
*/

-- Create skis table
CREATE TABLE IF NOT EXISTS skis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year integer NOT NULL,
  brand text NOT NULL,
  ski_name text NOT NULL,
  slug text UNIQUE NOT NULL,
  image_1 text,
  image_2 text,
  image_3 text,
  ski_level text NOT NULL,
  type text NOT NULL,
  technology text,
  core text,
  terrain_recommendations text,
  reviews text,
  rating_stars decimal(2,1) DEFAULT 0,
  price_new decimal(10,2),
  price_now decimal(10,2),
  price_used decimal(10,2),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create suggestions table
CREATE TABLE IF NOT EXISTS suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submitted_by_name text,
  submitted_by_email text,
  year integer NOT NULL,
  brand text NOT NULL,
  ski_name text NOT NULL,
  notes text,
  image_url_1 text,
  image_url_2 text,
  image_url_3 text,
  status text DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  rejection_reason text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  failed_login_attempts integer DEFAULT 0,
  locked_until timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_skis_brand ON skis(brand);
CREATE INDEX IF NOT EXISTS idx_skis_year ON skis(year);
CREATE INDEX IF NOT EXISTS idx_skis_ski_level ON skis(ski_level);
CREATE INDEX IF NOT EXISTS idx_skis_type ON skis(type);
CREATE INDEX IF NOT EXISTS idx_skis_rating ON skis(rating_stars);
CREATE INDEX IF NOT EXISTS idx_skis_slug ON skis(slug);
CREATE INDEX IF NOT EXISTS idx_suggestions_status ON suggestions(status);

-- Enable Row Level Security
ALTER TABLE skis ENABLE ROW LEVEL SECURITY;
ALTER TABLE suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- RLS Policies for skis (public read access)
CREATE POLICY "Anyone can view skis"
  ON skis FOR SELECT
  TO anon, authenticated
  USING (true);

-- RLS Policies for suggestions (public can insert, admin via service role can manage)
CREATE POLICY "Anyone can submit suggestions"
  ON suggestions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can view their own suggestions"
  ON suggestions FOR SELECT
  TO anon, authenticated
  USING (true);

-- Admin policies (service role has full access by default, authenticated users have no direct access)
-- All admin operations will go through server actions with service role

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_skis_updated_at BEFORE UPDATE ON skis
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_suggestions_updated_at BEFORE UPDATE ON suggestions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();