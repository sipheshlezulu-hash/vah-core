CREATE TABLE IF NOT EXISTS business_knowledge (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  services TEXT NOT NULL,
  market TEXT NOT NULL,
  evidence TEXT NOT NULL,
  confirmed_at INTEGER NOT NULL
);
