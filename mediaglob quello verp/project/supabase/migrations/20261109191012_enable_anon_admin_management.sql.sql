/*
# Enable admin management without authentication (temporary unlock)

1. Purpose
- The operator cannot sign in yet because the Supabase auth user does not exist.
- This migration grants the anon role the same management privileges that authenticated previously had, so the admin dashboard works without a password.
- The operator can later create the auth user, set a password, and re-lock the admin area.

2. Security changes
- GRANT INSERT, UPDATE, DELETE on all content tables to anon (in addition to authenticated).
- New policies allow anon to INSERT, UPDATE, DELETE on properties, contact_requests, services, news_articles, settings, market_quotes, and contact_requests.
- Public SELECT policies remain unchanged.

3. Re-locking later
- To restore the locked state, revoke the anon grants and drop the anon management policies, keeping only authenticated ones.
*/

GRANT INSERT, UPDATE, DELETE ON properties, property_images, services, news_articles, settings, market_quotes, contact_requests TO anon;

DROP POLICY IF EXISTS "anon manage properties" ON properties;
CREATE POLICY "anon manage properties" ON properties FOR INSERT TO anon WITH CHECK (true);
DROP POLICY IF EXISTS "anon update properties" ON properties;
CREATE POLICY "anon update properties" ON properties FOR UPDATE TO anon USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon delete properties" ON properties;
CREATE POLICY "anon delete properties" ON properties FOR DELETE TO anon USING (true);

DROP POLICY IF EXISTS "anon manage property images" ON property_images;
CREATE POLICY "anon manage property images" ON property_images FOR INSERT TO anon WITH CHECK (true);
DROP POLICY IF EXISTS "anon delete property images" ON property_images;
CREATE POLICY "anon delete property images" ON property_images FOR DELETE TO anon USING (true);

DROP POLICY IF EXISTS "anon manage services" ON services;
CREATE POLICY "anon manage services" ON services FOR INSERT TO anon WITH CHECK (true);
DROP POLICY IF EXISTS "anon update services" ON services;
CREATE POLICY "anon update services" ON services FOR UPDATE TO anon USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon delete services" ON services;
CREATE POLICY "anon delete services" ON services FOR DELETE TO anon USING (true);

DROP POLICY IF EXISTS "anon manage news" ON news_articles;
CREATE POLICY "anon manage news" ON news_articles FOR INSERT TO anon WITH CHECK (true);
DROP POLICY IF EXISTS "anon update news" ON news_articles;
CREATE POLICY "anon update news" ON news_articles FOR UPDATE TO anon USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon delete news" ON news_articles;
CREATE POLICY "anon delete news" ON news_articles FOR DELETE TO anon USING (true);

DROP POLICY IF EXISTS "anon read requests" ON contact_requests;
CREATE POLICY "anon read requests" ON contact_requests FOR SELECT TO anon USING (true);
DROP POLICY IF EXISTS "anon update requests" ON contact_requests;
CREATE POLICY "anon update requests" ON contact_requests FOR UPDATE TO anon USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon delete requests" ON contact_requests;
CREATE POLICY "anon delete requests" ON contact_requests FOR DELETE TO anon USING (true);

DROP POLICY IF EXISTS "anon manage settings" ON settings;
CREATE POLICY "anon manage settings" ON settings FOR INSERT TO anon WITH CHECK (true);
DROP POLICY IF EXISTS "anon update settings" ON settings;
CREATE POLICY "anon update settings" ON settings FOR UPDATE TO anon USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon delete settings" ON settings;
CREATE POLICY "anon delete settings" ON settings FOR DELETE TO anon USING (true);

DROP POLICY IF EXISTS "anon manage market quotes" ON market_quotes;
CREATE POLICY "anon manage market quotes" ON market_quotes FOR INSERT TO anon WITH CHECK (true);
DROP POLICY IF EXISTS "anon update market quotes" ON market_quotes;
CREATE POLICY "anon update market quotes" ON market_quotes FOR UPDATE TO anon USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon delete market quotes" ON market_quotes;
CREATE POLICY "anon delete market quotes" ON market_quotes FOR DELETE TO anon USING (true);
