/*
# Chat rooms schema (rooms, messages, presence)

1. New Tables
- rooms: unique chat rooms with name, description, creator, and creation time.
- messages: messages linked to a room.
- room_presence: heartbeat-based online users per room.
2. Index
- messages indexed by (room_id, created_at).
3. Security
- RLS enabled on all three tables.
- Existing policies intentionally allow public anon/authenticated access.
- Realtime enabled for rooms and messages.
*/

CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text DEFAULT '',
  created_by text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  nickname text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS room_presence (
  room_id uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  nickname text NOT NULL,
  last_seen timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, nickname)
);

CREATE INDEX IF NOT EXISTS messages_room_created_idx
  ON messages (room_id, created_at);

ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_presence ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON rooms TO anon, authenticated;
GRANT SELECT, INSERT ON messages TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON room_presence TO anon, authenticated;

DROP POLICY IF EXISTS "public_select_rooms" ON rooms;
CREATE POLICY "public_select_rooms" ON rooms
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_rooms" ON rooms;
CREATE POLICY "public_insert_rooms" ON rooms
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_select_messages" ON messages;
CREATE POLICY "public_select_messages" ON messages
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_messages" ON messages;
CREATE POLICY "public_insert_messages" ON messages
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_select_presence" ON room_presence;
CREATE POLICY "public_select_presence" ON room_presence
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_presence" ON room_presence;
CREATE POLICY "public_insert_presence" ON room_presence
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_presence" ON room_presence;
CREATE POLICY "public_update_presence" ON room_presence
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'rooms') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE rooms;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'messages') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE messages;
  END IF;
END $$;
