-- Visit counter tables (aggregates only; `seen` holds daily-salted hashes for ≤ 2 days)
CREATE TABLE IF NOT EXISTS daily (day TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0, uniques INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS seen (day TEXT NOT NULL, h TEXT NOT NULL, PRIMARY KEY (day, h));
CREATE TABLE IF NOT EXISTS pages (day TEXT NOT NULL, path TEXT NOT NULL, views INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, path));
CREATE TABLE IF NOT EXISTS countries (day TEXT NOT NULL, cc TEXT NOT NULL, visitors INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, cc));

-- Accounts (added for saved kundlis and synced progress)
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT, pw TEXT NOT NULL, rc TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (th TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS kundlis (id TEXT NOT NULL, user_id INTEGER NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (user_id, id));
CREATE TABLE IF NOT EXISTS user_state (user_id INTEGER PRIMARY KEY, data TEXT NOT NULL, updated INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS auth_fail (k TEXT NOT NULL, t INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS auth_fail_k ON auth_fail(k, t);

-- Push reminders (opt-in, worker/push.js). One row per browser that turned notifications on. id = base64url SHA-256 of the
-- push endpoint. Place: a key of Panchang.PLACES (pk) or coordinates rounded to 0.1 degree. prefs = JSON choices.
-- No email, IP address, user agent or encryption keys (pushes carry no payload). Deleted on unsubscribe and on 404/410.
CREATE TABLE IF NOT EXISTS push_subs (id TEXT PRIMARY KEY, endpoint TEXT NOT NULL, pk TEXT NOT NULL, lat REAL NOT NULL, lon REAL NOT NULL,
  tz TEXT NOT NULL, prefs TEXT NOT NULL, next_at INTEGER NOT NULL, msg TEXT, fails INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS push_subs_next ON push_subs(next_at);
