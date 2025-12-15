/*
  # Make Slug Column Nullable

  ## Changes Made

  1. **Alter skis Table**
     - Change `slug` column from `NOT NULL` to nullable
     - Keep the UNIQUE constraint to prevent duplicate slugs
     - This allows skis to exist without slugs temporarily until backfill is completed

  ## Rationale

  - Some skis in the database may not have slugs yet
  - The backfill process needs time to generate slugs for all existing skis
  - Making slug nullable prevents query failures when skis without slugs exist
  - The UNIQUE constraint remains to ensure no duplicate slugs
  - Once all slugs are backfilled, the column can be made NOT NULL again if desired
*/

-- Make slug column nullable while keeping it unique
ALTER TABLE skis ALTER COLUMN slug DROP NOT NULL;
