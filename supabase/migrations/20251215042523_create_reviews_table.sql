/*
  # Create Reviews Table

  ## New Tables
  
  1. **reviews**
     - `id` (uuid, primary key)
     - `ski_id` (uuid, foreign key to skis table)
     - `display_name` (text, required) - Public display name for reviewer
     - `rating` (integer, required, 1-5) - Star rating
     - `title` (text, optional) - Review title/headline
     - `review_body` (text, required) - Main review content
     - `status` (text, required, default 'Pending') - Pending, Approved, Rejected
     - `rejection_reason` (text, optional) - Admin note for rejection
     - `created_at` (timestamptz, default now())
     - `updated_at` (timestamptz, default now())
  
  ## Security
  
  1. **Enable RLS** on reviews table
  
  2. **Public policies** (unauthenticated users)
     - SELECT: Only approved reviews
     - INSERT: Allow anyone to submit reviews (they start as Pending)
  
  3. **Admin policies** (authenticated users)
     - SELECT: Can see all reviews regardless of status
     - UPDATE: Can approve/reject reviews and update status
     - DELETE: Can delete reviews
  
  ## Indexes
  
  - Index on ski_id for fast review lookups per ski
  - Index on status for filtering pending reviews in admin
*/

-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ski_id uuid NOT NULL REFERENCES skis(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text,
  review_body text NOT NULL,
  status text NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  rejection_reason text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS reviews_ski_id_idx ON reviews(ski_id);
CREATE INDEX IF NOT EXISTS reviews_status_idx ON reviews(status);

-- Enable RLS
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Public can view only approved reviews
CREATE POLICY "Anyone can view approved reviews"
  ON reviews
  FOR SELECT
  TO anon
  USING (status = 'Approved');

-- Public can insert reviews (they start as Pending)
CREATE POLICY "Anyone can submit reviews"
  ON reviews
  FOR INSERT
  TO anon
  WITH CHECK (status = 'Pending');

-- Authenticated users (admin) can view all reviews
CREATE POLICY "Admin can view all reviews"
  ON reviews
  FOR SELECT
  TO authenticated
  USING (true);

-- Authenticated users (admin) can update reviews
CREATE POLICY "Admin can update reviews"
  ON reviews
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Authenticated users (admin) can delete reviews
CREATE POLICY "Admin can delete reviews"
  ON reviews
  FOR DELETE
  TO authenticated
  USING (true);
