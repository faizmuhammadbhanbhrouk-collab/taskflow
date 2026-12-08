CREATE TABLE user_task_progress (
  username TEXT NOT NULL,
  task_key TEXT NOT NULL,
  completed_at INTEGER NOT NULL,
  PRIMARY KEY (username, task_key)
);
--> statement-breakpoint
CREATE TABLE task_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  task_key TEXT NOT NULL,
  task_name TEXT NOT NULL,
  category_title TEXT,
  action TEXT NOT NULL,
  at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE user_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  name TEXT NOT NULL,
  started_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  ended_at INTEGER
);
--> statement-breakpoint
CREATE TABLE user_daily_activity (
  username TEXT NOT NULL,
  day TEXT NOT NULL,
  active_seconds INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (username, day)
);
