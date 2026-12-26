/*
# Storage bucket for property images

1. Creates a public storage bucket `property-images`.
2. Policies allow public read and anon/authenticated upload+delete.
3. Used by the admin property editor to store unlimited images per listing.
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('property-images', 'property-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "public read property images" ON storage.objects;
CREATE POLICY "public read property images" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'property-images');

DROP POLICY IF EXISTS "public upload property images" ON storage.objects;
CREATE POLICY "public upload property images" ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'property-images');

DROP POLICY IF EXISTS "public delete property images" ON storage.objects;
CREATE POLICY "public delete property images" ON storage.objects
  FOR DELETE TO anon, authenticated
  USING (bucket_id = 'property-images');
