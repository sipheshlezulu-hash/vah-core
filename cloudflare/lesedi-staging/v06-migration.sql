CREATE TABLE IF NOT EXISTS scout_keys (
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 key_hash TEXT NOT NULL UNIQUE,
 expires_at INTEGER NOT NULL,
 usage_day TEXT NOT NULL DEFAULT '',
 day_count INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS scout_inbox (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 id TEXT NOT NULL,
 fingerprint TEXT NOT NULL,
 title TEXT NOT NULL,
 buyer TEXT NOT NULL,
 url TEXT NOT NULL,
 deadline TEXT,
 evidence TEXT NOT NULL,
 budget TEXT NOT NULL,
 checked_date TEXT NOT NULL,
 received_at INTEGER NOT NULL,
 state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','accepted','rejected')),
 reviewed_at INTEGER,
 PRIMARY KEY(user_id,id),
 UNIQUE(user_id,fingerprint)
);
CREATE INDEX IF NOT EXISTS scout_inbox_user_state ON scout_inbox(user_id,state,received_at);
CREATE TABLE IF NOT EXISTS source_checks (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 source TEXT NOT NULL CHECK(source IN ('treasury','worldbank')),
 checked_at INTEGER NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('failed','partial','ok')),
 detail TEXT NOT NULL,
 matches INTEGER NOT NULL,
 PRIMARY KEY(user_id,source)
);
