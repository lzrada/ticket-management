/*
# Create IT Helpdesk schema (technicians, tickets, comments, activity)

1. Plain-English summary
This migration creates the four tables the IT Helpdesk Ticketing System needs:
technicians (the support team), tickets (support requests), ticket_comments
(discussion on a ticket), and ticket_activity (an audit trail of changes).
It also seeds the six technicians used by the app.

2. New Tables
- `technicians`: support staff. Columns: id (text primary key, e.g. "T-001"),
  name, email (unique), department, available (boolean, default true).
- `tickets`: support requests. Columns: id (text primary key, e.g. "TKT-1042"),
  title, description, category, priority (Low/Medium/High/Critical),
  status (Open/In Progress/Resolved/Closed), assignee_id (nullable FK to
  technicians; set to NULL if the technician is deleted), reporter,
  created_at and updated_at (timestamps, default now()).
- `ticket_comments`: comments on a ticket. Columns: id (uuid),
  ticket_id (FK to tickets, cascade delete), author, content, created_at.
- `ticket_activity`: timeline entries per ticket. Columns: id (uuid),
  ticket_id (FK to tickets, cascade delete), type (created/status/priority/
  assignment/comment/updated), message, actor, created_at.

3. Modified Tables
- None. All tables are new.

4. Security
- Row Level Security is ENABLED on all four tables.
- This is a single-tenant, no-sign-in prototype: the data is intentionally
  shared, so policies allow full CRUD to `anon` and `authenticated` with
  `USING (true)` / `WITH CHECK (true)`. This is a deliberate decision, not a
  shortcut. When authentication is added later, these policies must be
  replaced with ownership-scoped ones.
- Privileges are granted explicitly: SELECT, INSERT, UPDATE, DELETE on all
  four tables to `anon` and `authenticated` (the roles the Data API uses).
  No `service_role` grant is needed (no edge functions read these tables).

5. Important notes
- Priority/status values are constrained with CHECK constraints.
- Indexes are added on foreign keys and commonly filtered columns
  (tickets.status, tickets.assignee_id, ticket_comments.ticket_id,
  ticket_activity.ticket_id).
- Technician rows are seeded with stable ids (T-001 … T-006) so replays of
  this migration on a fresh database produce identical data.
- Ticket rows are NOT seeded here; the app seeds sample tickets on first run
  when the table is empty.
- All statements are idempotent (IF NOT EXISTS / DROP POLICY IF EXISTS).
*/

CREATE TABLE IF NOT EXISTS technicians (
  id text PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  department text NOT NULL,
  available boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS tickets (
  id text PRIMARY KEY,
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL,
  priority text NOT NULL CHECK (priority IN ('Low', 'Medium', 'High', 'Critical')),
  status text NOT NULL CHECK (status IN ('Open', 'In Progress', 'Resolved', 'Closed')),
  assignee_id text REFERENCES technicians(id) ON DELETE SET NULL,
  reporter text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ticket_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id text NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  author text NOT NULL,
  content text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ticket_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id text NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('created', 'status', 'priority', 'assignment', 'comment', 'updated')),
  message text NOT NULL,
  actor text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets (status);
CREATE INDEX IF NOT EXISTS idx_tickets_assignee ON tickets (assignee_id);
CREATE INDEX IF NOT EXISTS idx_tickets_created_at ON tickets (created_at);
CREATE INDEX IF NOT EXISTS idx_ticket_comments_ticket ON ticket_comments (ticket_id);
CREATE INDEX IF NOT EXISTS idx_ticket_activity_ticket ON ticket_activity (ticket_id);

ALTER TABLE technicians ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_activity ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON technicians TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON tickets TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ticket_comments TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ticket_activity TO anon, authenticated;

DROP POLICY IF EXISTS "technicians_select" ON technicians;
CREATE POLICY "technicians_select" ON technicians FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "technicians_insert" ON technicians;
CREATE POLICY "technicians_insert" ON technicians FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "technicians_update" ON technicians;
CREATE POLICY "technicians_update" ON technicians FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "technicians_delete" ON technicians;
CREATE POLICY "technicians_delete" ON technicians FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tickets_select" ON tickets;
CREATE POLICY "tickets_select" ON tickets FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tickets_insert" ON tickets;
CREATE POLICY "tickets_insert" ON tickets FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "tickets_update" ON tickets;
CREATE POLICY "tickets_update" ON tickets FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "tickets_delete" ON tickets;
CREATE POLICY "tickets_delete" ON tickets FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "ticket_comments_select" ON ticket_comments;
CREATE POLICY "ticket_comments_select" ON ticket_comments FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "ticket_comments_insert" ON ticket_comments;
CREATE POLICY "ticket_comments_insert" ON ticket_comments FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "ticket_comments_update" ON ticket_comments;
CREATE POLICY "ticket_comments_update" ON ticket_comments FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "ticket_comments_delete" ON ticket_comments;
CREATE POLICY "ticket_comments_delete" ON ticket_comments FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "ticket_activity_select" ON ticket_activity;
CREATE POLICY "ticket_activity_select" ON ticket_activity FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "ticket_activity_insert" ON ticket_activity;
CREATE POLICY "ticket_activity_insert" ON ticket_activity FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "ticket_activity_update" ON ticket_activity;
CREATE POLICY "ticket_activity_update" ON ticket_activity FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "ticket_activity_delete" ON ticket_activity;
CREATE POLICY "ticket_activity_delete" ON ticket_activity FOR DELETE
TO anon, authenticated USING (true);

INSERT INTO technicians (id, name, email, department, available) VALUES
  ('T-001', 'Sarah Mitchell', 'sarah.mitchell@helpdesk.io', 'Network Infrastructure', true),
  ('T-002', 'David Chen', 'david.chen@helpdesk.io', 'Hardware Support', true),
  ('T-003', 'Priya Sharma', 'priya.sharma@helpdesk.io', 'Software & Applications', false),
  ('T-004', 'Marcus Johnson', 'marcus.johnson@helpdesk.io', 'Security', true),
  ('T-005', 'Elena Rodriguez', 'elena.rodriguez@helpdesk.io', 'Email & Communications', true),
  ('T-006', 'Tom Okafor', 'tom.okafor@helpdesk.io', 'Account Administration', false)
ON CONFLICT (id) DO NOTHING;
