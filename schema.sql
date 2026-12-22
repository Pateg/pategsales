CREATE TABLE IF NOT EXISTS prospects(
 id TEXT PRIMARY KEY, business TEXT NOT NULL, owner TEXT, phone TEXT, whatsapp TEXT, email TEXT,
 category TEXT, area TEXT, address TEXT, website TEXT, has_website BOOLEAN DEFAULT false,
 google_rating NUMERIC, status TEXT DEFAULT 'New', priority TEXT DEFAULT 'Medium',
 notes TEXT, follow_up DATE, last_contact DATE, deal_value NUMERIC DEFAULT 0,
 created_at TIMESTAMPTZ DEFAULT now(), updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS activities(
 id TEXT PRIMARY KEY, prospect_id TEXT REFERENCES prospects(id) ON DELETE CASCADE,
 type TEXT, note TEXT, created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_prospects_status ON prospects(status);
CREATE INDEX IF NOT EXISTS idx_prospects_follow ON prospects(follow_up);
