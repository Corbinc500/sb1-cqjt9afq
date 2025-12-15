/*
  # Fix Column Name Mismatches

  ## Changes Made

  1. **Rename Image Columns**
     - Rename `img_1` to `image_1`
     - Rename `img_2` to `image_2`
     - Rename `img_3` to `image_3`

  2. **Rename Rating Column**
     - Rename `ski_rating_in_stars` to `rating_stars`

  ## Rationale

  - The code expects columns named `image_1`, `image_2`, `image_3`, and `rating_stars`
  - The database currently has `img_1`, `img_2`, `img_3`, and `ski_rating_in_stars`
  - This mismatch is causing queries to fail and no skis to display
  - Renaming the columns will fix the issue without requiring code changes
*/

-- Rename image columns to match code expectations
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'skis' AND column_name = 'img_1'
  ) THEN
    ALTER TABLE skis RENAME COLUMN img_1 TO image_1;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'skis' AND column_name = 'img_2'
  ) THEN
    ALTER TABLE skis RENAME COLUMN img_2 TO image_2;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'skis' AND column_name = 'img_3'
  ) THEN
    ALTER TABLE skis RENAME COLUMN img_3 TO image_3;
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'skis' AND column_name = 'ski_rating_in_stars'
  ) THEN
    ALTER TABLE skis RENAME COLUMN ski_rating_in_stars TO rating_stars;
  END IF;
END $$;
