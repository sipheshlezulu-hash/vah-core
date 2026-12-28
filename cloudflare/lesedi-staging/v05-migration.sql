CREATE TABLE IF NOT EXISTS commercial_plans (
 user_id TEXT NOT NULL,
 opportunity_id TEXT NOT NULL,
 revision TEXT NOT NULL,
 proposal TEXT NOT NULL,
 outreach TEXT NOT NULL,
 follow_up_date TEXT,
 follow_up_note TEXT NOT NULL DEFAULT '',
 follow_up_done INTEGER NOT NULL DEFAULT 0 CHECK(follow_up_done IN (0,1)),
 approved_at INTEGER,
 updated_at INTEGER NOT NULL,
 PRIMARY KEY(user_id,opportunity_id),
 FOREIGN KEY(user_id,opportunity_id) REFERENCES opportunities(user_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS revenue_goals (
 user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 target_rand INTEGER NOT NULL CHECK(target_rand BETWEEN 1 AND 100000000),
 starts_at INTEGER NOT NULL,
 deadline_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS cash_events (
 user_id TEXT NOT NULL,
 opportunity_id TEXT NOT NULL,
 id TEXT NOT NULL,
 delta_rand INTEGER NOT NULL CHECK(delta_rand BETWEEN -100000000 AND 100000000),
 recorded_at INTEGER NOT NULL,
 PRIMARY KEY(user_id,id),
 FOREIGN KEY(user_id,opportunity_id) REFERENCES opportunities(user_id,id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS cash_events_user_date ON cash_events(user_id,recorded_at);
