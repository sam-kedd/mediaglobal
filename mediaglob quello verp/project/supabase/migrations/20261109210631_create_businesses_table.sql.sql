/*
# Create businesses table for commercial activities listings

1. New Tables
- `businesses`: public commercial-activity listings (bars, restaurants, shops, workshops, etc.)
  - id (uuid, primary key)
  - title (text, not null) — name of the activity
  - city (text, not null)
  - sector (text, not null) — business sector: Bar/Caffè, Ristorante/Pizzeria, Negozio/Commercio, Officina/Auto, Estetica/Wellness, Albergo/Struttura, Altro
  - deal_type (text, not null) — 'Vendita' or 'Affitto' (cession or transfer)
  - price (numeric, not null, >= 0) — asking price or monthly rent
  - revenue (numeric, default 0) — average monthly revenue for context
  - employees (integer, default 0) — number of employees included
  - sqm (numeric, not null, > 0) — premises surface
  - description (text, not null)
  - featured (boolean, default false)
  - amenities (text[], default '{}') — array of amenity keys
  - images (text[], default '{}') — array of image URLs
  - is_demo (boolean, default true)
  - created_at (timestamptz, default now())

2. Security
- Enable RLS on `businesses`.
- Grant SELECT to anon + authenticated (public read).
- Grant INSERT, UPDATE, DELETE to authenticated (admin management).
- Four separate policies (select/insert/update/delete), matching the properties table pattern.

3. Important notes
- This table is separate from `properties` — it holds commercial activities only.
- No foreign keys to `properties`.
- Seeded with two demo entries.
*/

CREATE TABLE IF NOT EXISTS businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  city text NOT NULL,
  sector text NOT NULL,
  deal_type text NOT NULL CHECK (deal_type IN ('Vendita','Affitto')),
  price numeric NOT NULL CHECK (price >= 0),
  revenue numeric NOT NULL DEFAULT 0,
  employees integer NOT NULL DEFAULT 0,
  sqm numeric NOT NULL CHECK (sqm > 0),
  description text NOT NULL DEFAULT '',
  featured boolean NOT NULL DEFAULT false,
  amenities text[] NOT NULL DEFAULT '{}',
  images text[] NOT NULL DEFAULT '{}',
  is_demo boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON businesses TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON businesses TO authenticated;

DROP POLICY IF EXISTS "public read businesses" ON businesses;
CREATE POLICY "public read businesses" ON businesses FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "authenticated insert businesses" ON businesses;
CREATE POLICY "authenticated insert businesses" ON businesses FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated update businesses" ON businesses;
CREATE POLICY "authenticated update businesses" ON businesses FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "authenticated delete businesses" ON businesses;
CREATE POLICY "authenticated delete businesses" ON businesses FOR DELETE
  TO authenticated USING (true);

INSERT INTO businesses (title, city, sector, deal_type, price, revenue, employees, sqm, description, featured, is_demo) VALUES
('Bar-tabacchi avviato', 'Torino', 'Bar/Caffè', 'Vendita', 95000, 22000, 2, 78, 'Attività storica con passaggio costante, licenza tabacchi attiva e clienti affezionati.', true, true),
('Ristorante pizzeria in centro', 'Bologna', 'Ristorante/Pizzeria', 'Vendita', 180000, 45000, 5, 220, 'Locale avviato in zona ad alta frequentazione, forno a legna e sala amplia.', true, true)
ON CONFLICT DO NOTHING;