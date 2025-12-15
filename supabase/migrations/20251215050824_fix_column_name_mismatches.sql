/*
  # Fix Column Name Mismatches

  1. Changes
    - Rename `ski_rating_in_stars` to `rating_stars` for consistency with TypeScript interface
    - Rename `img_1` to `image_1` for consistency
    - Rename `img_2` to `image_2` for consistency
    - Rename `img_3` to `image_3` for consistency

  2. Notes
    - These changes align the database schema with the application's TypeScript interfaces
    - No data is lost, only column names are changed
*/

-- Rename rating column
ALTER TABLE skis RENAME COLUMN ski_rating_in_stars TO rating_stars;

-- Rename image columns
ALTER TABLE skis RENAME COLUMN img_1 TO image_1;
ALTER TABLE skis RENAME COLUMN img_2 TO image_2;
ALTER TABLE skis RENAME COLUMN img_3 TO image_3;
