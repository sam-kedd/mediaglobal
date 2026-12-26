/*
# Add images array to properties table

1. Adds `images jsonb NOT NULL DEFAULT '[]'` to `properties`.
2. Stores an ordered array of public image URLs per listing.
3. No data loss; existing rows get an empty array.
*/

ALTER TABLE properties ADD COLUMN IF NOT EXISTS images jsonb NOT NULL DEFAULT '[]'::jsonb;
