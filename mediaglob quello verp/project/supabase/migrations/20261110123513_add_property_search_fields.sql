/*
# Add property search fields

1. New Columns on `properties`
- `property_type` (text) — specific building type: Appartamento, Casa indipendente, Villa, Ufficio, Garage, Terreno, etc.
- `floor` (text) — floor level: PT, 1, 2, 3, Ultimo, etc.
- `condition` (text) — state of the property: Nuova costruzione, Ristrutturato, Da ristrutturare, Seconda mano
2. Notes
- All columns are nullable so existing rows remain valid.
- The frontend filter panel uses these alongside existing columns (price, sqm, rooms, bathrooms, energy_class, amenities, deal_type).
*/

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'properties' AND column_name = 'property_type') THEN
    ALTER TABLE properties ADD COLUMN property_type text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'properties' AND column_name = 'floor') THEN
    ALTER TABLE properties ADD COLUMN floor text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'properties' AND column_name = 'condition') THEN
    ALTER TABLE properties ADD COLUMN condition text;
  END IF;
END $$;
