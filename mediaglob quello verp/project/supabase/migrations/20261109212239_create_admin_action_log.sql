/*
# Add admin_action_log table

1. New Tables
- `admin_action_log`: records every admin action (create/update/delete on properties, businesses, news, services, stock quotes, contacts, user moderation) with timestamp and description.
  - `id` uuid PK
  - `action` text NOT NULL — human-readable description (e.g. "Admin ha eliminato l'annuncio ID #002")
  - `created_at` timestamptz DEFAULT now()

2. Security
- RLS enabled.
- SELECT granted to authenticated (admin can see the log).
- INSERT granted to authenticated (admin app writes log entries).
- No anon access — this is admin-only data.
*/

CREATE TABLE IF NOT EXISTS admin_action_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE admin_action_log ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON admin_action_log TO authenticated;

DROP POLICY IF EXISTS "authenticated read admin log" ON admin_action_log;
CREATE POLICY "authenticated read admin log" ON admin_action_log FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "authenticated insert admin log" ON admin_action_log;
CREATE POLICY "authenticated insert admin log" ON admin_action_log FOR INSERT TO authenticated WITH CHECK (true);