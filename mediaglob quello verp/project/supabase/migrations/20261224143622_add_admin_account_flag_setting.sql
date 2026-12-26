/*
# Add admin account flag setting

1. Purpose
- Adds a settings row `admin_account` that records whether an administrator account with password has been created.
- The app uses this flag to decide whether the admin area requires credentials: when the row is missing or false, the admin area stays open (no password prompt anywhere, including lockdown/maintenance screens).

2. Modified tables
- `settings`: inserts one new key/value row (no schema change).

3. Security
- No RLS changes; `settings` policies already govern access.

4. Notes
- Idempotent: re-running does not duplicate or overwrite.
*/

INSERT INTO settings (key, value)
VALUES ('admin_account', 'false'::jsonb)
ON CONFLICT (key) DO NOTHING;
