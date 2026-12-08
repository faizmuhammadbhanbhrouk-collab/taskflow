DROP TABLE entries;
--> statement-breakpoint
CREATE TABLE task_progress (
  task_key TEXT PRIMARY KEY,
  completed INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL
);
