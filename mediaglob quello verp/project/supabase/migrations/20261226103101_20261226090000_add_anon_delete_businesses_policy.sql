/*
# Allow anon-key delete on businesses

1. Summary
   - The admin panel deletes business listings through the anon-key Supabase client. The `businesses` table had DELETE granted to `anon` but no RLS policy for the `anon` role, so every delete failed silently (row-level security blocked it). `properties` already has the equivalent policy and works.

2. Security changes
   - Add RLS policy `anon delete businesses` on `businesses` FOR DELETE TO anon USING (true).
   - This keeps the existing behavior of the app, where listing moderation (create/edit/delete) is done from the admin panel without a signed-in Supabase session. All other verbs and policies are unchanged.
   - Note: this follows the pre-existing, intentional pattern of this single-tenant project (the `properties` table has the same anon delete policy). No other roles or tables are touched.

3. Notes
   - Idempotent: policy is dropped first, then recreated.
*/

DROP POLICY IF EXISTS "anon delete businesses" ON businesses;

CREATE POLICY "anon delete businesses"
ON businesses FOR DELETE
TO anon
USING (true);
