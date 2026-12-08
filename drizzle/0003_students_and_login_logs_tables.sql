CREATE TABLE students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  username TEXT NOT NULL,
  password TEXT NOT NULL,
  phone TEXT,
  course TEXT,
  created_at INTEGER NOT NULL,
  last_login_at INTEGER
);
--> statement-breakpoint
CREATE TABLE login_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  name TEXT NOT NULL,
  at INTEGER NOT NULL
);
