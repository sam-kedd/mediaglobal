/*
# Add amenities to properties

1. Changes
- Adds `amenities jsonb NOT NULL DEFAULT '[]'` to `properties`.
- Stores an array of amenity keys (e.g. ["garage","garden","ac"]).
- Existing rows get an empty array; no data is lost.

2. Security
- No policy changes; the column inherits existing RLS rules.
*/

ALTER TABLE properties ADD COLUMN IF NOT EXISTS amenities jsonb NOT NULL DEFAULT '[]'::jsonb;
