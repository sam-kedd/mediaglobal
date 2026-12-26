/*
# Alert email recipients for secret logo unlock

1. Changes
- Inserts a new `settings` row with key `secret_unlock_emails` containing the
  default recipient list: liminalfoundation@outlook.com and
  geom.salvatoreporcheddu@gmail.com.
- No new tables, no schema changes to existing tables.
2. Security
- `settings` is already readable by anon+authenticated and writable by authenticated.
- No RLS or grant changes needed.
3. Important notes
- The value is a JSON array of email strings, managed from the admin panel
  "Avvisi" tab. The edge function `send-secret-unlock-alert` reads this row
  to know which addresses to notify.
*/

INSERT INTO settings (key, value)
VALUES ('secret_unlock_emails', '["liminalfoundation@outlook.com","geom.salvatoreporcheddu@gmail.com"]'::jsonb)
ON CONFLICT (key) DO NOTHING;
