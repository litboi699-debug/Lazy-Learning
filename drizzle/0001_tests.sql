CREATE TABLE IF NOT EXISTS test_progress (
 username TEXT NOT NULL, test TEXT NOT NULL, snapshot TEXT NOT NULL,
 updated_at INTEGER NOT NULL, PRIMARY KEY (username, test)
);
