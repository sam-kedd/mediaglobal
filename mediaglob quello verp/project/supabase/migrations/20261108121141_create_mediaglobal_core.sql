/*
# MediaGlobal core public content and visitor activity

1. New Tables
- `visitors`: anonymous visitor profiles identified by display name, with moderation status.
- `activity_log`: visitor actions such as page views, favorites, and contact taps.
- `properties`: public real-estate listings and details.
- `property_images`: ordered image URLs for listings.
- `services`: public agency services.
- `news_articles`: public news content.
- `contact_requests`: visitor enquiries and viewing requests.
- `settings`: single source of truth for agency contact details.
- `market_quotes`: admin-managed informational market rows.

2. Security
- RLS is enabled on every table.
- Public visitor-facing reads and writes are limited to the public app flow.
- Authenticated users can manage content rows; the app can later connect this to an admin role claim.
- Grants are explicit for anon and authenticated roles.

3. Important notes
- No auth users or passwords are seeded.
- Contact details are seeded from the agency brief and can be updated from the admin area.
- Seeded listings are clearly marked as demo content until replaced with verified agency data.
*/

CREATE TABLE IF NOT EXISTS visitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) >= 2),
  created_at timestamptz NOT NULL DEFAULT now(),
  banned_until timestamptz,
  permanently_banned boolean NOT NULL DEFAULT false
);
CREATE TABLE IF NOT EXISTS activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id uuid REFERENCES visitors(id) ON DELETE SET NULL,
  action text NOT NULL,
  detail text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  city text NOT NULL,
  category text NOT NULL,
  deal_type text NOT NULL CHECK (deal_type IN ('Vendita','Affitto')),
  price numeric NOT NULL CHECK (price >= 0),
  sqm numeric NOT NULL CHECK (sqm > 0),
  rooms integer NOT NULL DEFAULT 0,
  bathrooms integer NOT NULL DEFAULT 0,
  energy_class text NOT NULL DEFAULT 'G',
  description text NOT NULL DEFAULT '',
  featured boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS property_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true
);
CREATE TABLE IF NOT EXISTS news_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  author text NOT NULL,
  excerpt text NOT NULL,
  body text NOT NULL,
  cover_url text,
  published_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS contact_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id uuid REFERENCES visitors(id) ON DELETE SET NULL,
  request_type text NOT NULL,
  property_id uuid REFERENCES properties(id) ON DELETE SET NULL,
  name text NOT NULL,
  contact text NOT NULL,
  message text NOT NULL,
  preferred_date date,
  handled boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS market_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  value text NOT NULL,
  change_percent numeric NOT NULL DEFAULT 0,
  source text NOT NULL,
  observed_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE news_articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE market_quotes ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON visitors TO anon, authenticated;
GRANT SELECT, INSERT ON activity_log TO anon, authenticated;
GRANT SELECT ON properties, property_images, services, news_articles, settings, market_quotes TO anon, authenticated;
GRANT INSERT ON contact_requests TO anon, authenticated;
GRANT SELECT, UPDATE, INSERT, DELETE ON properties, property_images, services, news_articles, settings, market_quotes, contact_requests TO authenticated;

DROP POLICY IF EXISTS "public read visitors" ON visitors;
CREATE POLICY "public read visitors" ON visitors FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "public create visitors" ON visitors;
CREATE POLICY "public create visitors" ON visitors FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public update visitors" ON visitors;
CREATE POLICY "public update visitors" ON visitors FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "public log activity" ON activity_log;
CREATE POLICY "public log activity" ON activity_log FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public read activity" ON activity_log;
CREATE POLICY "public read activity" ON activity_log FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "public read properties" ON properties;
CREATE POLICY "public read properties" ON properties FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "authenticated manage properties" ON properties;
CREATE POLICY "authenticated manage properties" ON properties FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated update properties" ON properties;
CREATE POLICY "authenticated update properties" ON properties FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated delete properties" ON properties;
CREATE POLICY "authenticated delete properties" ON properties FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "public read property images" ON property_images;
CREATE POLICY "public read property images" ON property_images FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "authenticated manage property images" ON property_images;
CREATE POLICY "authenticated manage property images" ON property_images FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated delete property images" ON property_images;
CREATE POLICY "authenticated delete property images" ON property_images FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "public read services" ON services;
CREATE POLICY "public read services" ON services FOR SELECT TO anon, authenticated USING (active = true OR auth.role() = 'authenticated');
DROP POLICY IF EXISTS "authenticated manage services" ON services;
CREATE POLICY "authenticated manage services" ON services FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated update services" ON services;
CREATE POLICY "authenticated update services" ON services FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated delete services" ON services;
CREATE POLICY "authenticated delete services" ON services FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "public read news" ON news_articles;
CREATE POLICY "public read news" ON news_articles FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "authenticated manage news" ON news_articles;
CREATE POLICY "authenticated manage news" ON news_articles FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated update news" ON news_articles;
CREATE POLICY "authenticated update news" ON news_articles FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated delete news" ON news_articles;
CREATE POLICY "authenticated delete news" ON news_articles FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "public create requests" ON contact_requests;
CREATE POLICY "public create requests" ON contact_requests FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated read requests" ON contact_requests;
CREATE POLICY "authenticated read requests" ON contact_requests FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "authenticated manage requests" ON contact_requests;
CREATE POLICY "authenticated manage requests" ON contact_requests FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated delete requests" ON contact_requests;
CREATE POLICY "authenticated delete requests" ON contact_requests FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "public read settings" ON settings;
CREATE POLICY "public read settings" ON settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "authenticated manage settings" ON settings;
CREATE POLICY "authenticated manage settings" ON settings FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated update settings" ON settings;
CREATE POLICY "authenticated update settings" ON settings FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated delete settings" ON settings;
CREATE POLICY "authenticated delete settings" ON settings FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "public read market quotes" ON market_quotes;
CREATE POLICY "public read market quotes" ON market_quotes FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "authenticated manage market quotes" ON market_quotes;
CREATE POLICY "authenticated manage market quotes" ON market_quotes FOR INSERT TO authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated update market quotes" ON market_quotes;
CREATE POLICY "authenticated update market quotes" ON market_quotes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "authenticated delete market quotes" ON market_quotes;
CREATE POLICY "authenticated delete market quotes" ON market_quotes FOR DELETE TO authenticated USING (true);

INSERT INTO settings (key, value) VALUES
('contacts', '{"phones":["335-7091-916"],"emails":["salvosalvy@hotmail.it"],"addresses":["Viale Mentana, Parma"]}'::jsonb)
ON CONFLICT (key) DO NOTHING;
INSERT INTO services (title, description, sort_order) VALUES
('Compravendita', 'Accompagniamo ogni compravendita con precisione, dalla prima visita al rogito.', 1),
('Locazioni', 'Soluzioni abitative e professionali con una selezione attenta e trasparente.', 2),
('Cessione e acquisto di attività', 'Valorizziamo imprese e attività con riservatezza e visione.', 3),
('Valutazione gratuita', 'Una lettura concreta del valore del tuo immobile, senza costi iniziali.', 4),
('Consulenza su mutui', 'Orientamento chiaro per scegliere il percorso finanziario più adatto.', 5),
('Pratiche e documenti', 'Ordine e supporto per arrivare preparati a ogni passaggio.', 6),
('Italia e estero', 'Intermediazioni immobiliari e aziendali anche oltre i confini italiani.', 7)
ON CONFLICT DO NOTHING;
INSERT INTO properties (title, city, category, deal_type, price, sqm, rooms, bathrooms, energy_class, description, featured, is_demo) VALUES
('Attico panoramico', 'Milano', 'Residenziale', 'Vendita', 685000, 145, 5, 2, 'A2', 'Un attico luminoso con terrazza e una vista che non ha bisogno di filtri.', true, true),
('Trilocale essenziale', 'Roma', 'Residenziale', 'Affitto', 1450, 92, 3, 2, 'B', 'Spazi ben distribuiti nel cuore di un quartiere servito.', true, true),
('Bar-tabacchi avviato', 'Torino', 'Attività Commerciale', 'Vendita', 235000, 78, 3, 1, 'C', 'Attività con passaggio e potenziale, da valutare con dati alla mano.', true, true),
('Capannone logistico', 'Verona', 'Industriale', 'Affitto', 4800, 1200, 0, 2, 'D', 'Superficie versatile per logistica e produzione, con accessi comodi.', true, true);
INSERT INTO news_articles (title, author, excerpt, body) VALUES
('Il valore di una scelta ben accompagnata', 'MediaGlobal', 'Tra mercato, documenti e persone: perché il metodo conta.', 'Ogni operazione immobiliare parte da una domanda semplice e arriva a una decisione importante. Il nostro lavoro è rendere leggibile ogni passaggio.'),
('Casa o attività: il primo passo è ascoltare', 'MediaGlobal', 'Una consulenza utile inizia prima della visita.', 'Conoscere obiettivi, tempi e priorità permette di cercare meglio e decidere con maggiore serenità.');