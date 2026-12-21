// Drizzle schema for STC Developers.
//
// The assignment catalog (243 tasks from Faiz's own TaskFlow Pro project
// data.json) is static project data bundled in catalog.ts. Persisted
// state: the student's own progress (one row per task marked completed),
// the admin's student registrar (one row per registered student, added
// from the Admin Control Panel like the original portal's registrar),
// a login-activity log (one row per successful student sign-in), and —
// so the admin can see each login user's own history (Faiz: "admin ma
// login user ke history pata chala k user na kitna assignments keya
// han or din ma kitna time active rahata ha") — per-user assignment
// progress (which student completed which task, and when), an
// append-only per-user task history, login sessions, and per-day
// active-time totals fed by the dashboard's heartbeat.

import {
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

export const taskProgress = sqliteTable("task_progress", {
  taskKey: text("task_key").primaryKey(),
  completed: integer("completed").notNull().default(1),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Students registered by the admin in the Admin Control Panel. The
// password is the one the admin assigns and shares with the student —
// the original portal's registrar keeps it visible to the admin for
// exactly that reason, and so does this one. `role` is the Account
// Role chosen in the Register New Student form, exactly like the
// original portal's form (Faiz, 2026-12-03, with screenshots of that
// form): "student" = 👩‍🎓 Student Developer, "mentor" =
// Instructor / Mentor, "admin" = 🛡️ Administrator. Rows registered
// before the role existed default to "student".
export const students = sqliteTable("students", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  username: text("username").notNull(),
  password: text("password").notNull(),
  role: text("role", { enum: ["student", "mentor", "admin"] })
    .notNull()
    .default("student"),
  phone: text("phone"),
  course: text("course"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  lastLoginAt: integer("last_login_at", { mode: "timestamp_ms" }),
  // Single-device lock (Faiz, 2026-12-03: "🔒 Bound to System be
  // karo" — the original admin's System Device Locks): the browser
  // device id this account is bound to. Null = not bound yet ("Ready
  // to Bind"): the account binds itself to the device of its first
  // successful portal sign-in, and after that only that same device
  // can sign in, until the admin unlocks the lock (resetStudentDeviceLock
  // / resetAllDeviceLocks). The admin can also bind an account by hand
  // (bindStudentDevice) to the system the admin panel is open on.
  // Accounts with the "admin" role are never
  // bound — they sign in from any system, like the original's
  // "Admin (Any System)" row. boundDeviceLabel is the human-readable
  // browser/platform name captured at bind time, shown in the admin's
  // Device / System Lock column.
  boundDeviceId: text("bound_device_id"),
  boundDeviceLabel: text("bound_device_label"),
  boundAt: integer("bound_at", { mode: "timestamp_ms" }),
  // TaskFlow Pro import (Faiz, 2026-12-07: "yah profiles bnane hn" —
  // the 67 profiles from his taskflow_admin_database_backup_2026-12-07.json).
  // importedCompleted / importedPercentage are that backup's own
  // completedCount / percentage for the profile, kept as imported
  // numbers: the backup carries counts only, not WHICH assignments
  // were done, so they are never converted into user_task_progress
  // rows (that would invent per-task history). Null for accounts
  // created inside STC itself. isExempt is the backup's isExempt:
  // exempt accounts (like admin-role ones) are never bound to or
  // blocked by the single-device lock — TaskFlow showed them as
  // "Multi-Device (Unrestricted)".
  importedCompleted: integer("imported_completed"),
  importedPercentage: integer("imported_percentage"),
  isExempt: integer("is_exempt").notNull().default(0),
  // Advance (Python) portal access, selected per student by the
  // admin (Sir Mukesh, 2026-12-21): only selected students see the
  // Advance section. Default 0 = not selected.
  advanceAccess: integer("advance_access").notNull().default(0),
});

// One row per successful student sign-in, newest first in the admin's
// Login Activity view. One login EPISODE is one row: studentLogin
// skips the insert when the same username already signed in within
// the last two minutes (a double submit / repeat sign-in in the same
// minute), and migration 0005 collapsed the duplicate rows that rule
// would have prevented — so the admin's Total Logins, each student's
// own login count and this list always agree with each other.
export const loginLogs = sqliteTable("login_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull(),
  name: text("name").notNull(),
  at: integer("at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Per-user assignment progress: one row per (student, task) that THAT
// student has marked complete from their own dashboard. The portal's
// shared task_progress above stays the class-wide progress the student
// dashboard shows; this table is what lets the admin answer "is user
// ne kitne assignments kiye hain". Username is the login username,
// stored lower-cased. Rows exist only for completions recorded since
// per-user tracking was added — earlier shared progress is not
// attributed to anyone.
export const userTaskProgress = sqliteTable(
  "user_task_progress",
  {
    username: text("username").notNull(),
    taskKey: text("task_key").notNull(),
    completedAt: integer("completed_at", { mode: "timestamp_ms" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.username, t.taskKey] })],
);

// Append-only per-user assignment history: every time a student marks
// a task complete or back to pending from their dashboard, one row
// lands here, so the admin can open a student's history and see which
// assignment was done, and when.
export const taskHistory = sqliteTable("task_history", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull(),
  taskKey: text("task_key").notNull(),
  taskName: text("task_name").notNull(),
  categoryTitle: text("category_title"),
  action: text("action", { enum: ["completed", "pending"] }).notNull(),
  at: integer("at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// One row per student sign-in session. The dashboard sends a heartbeat
// while it is open; lastSeenAt moves with each heartbeat and endedAt is
// stamped on Logout. A session the browser simply closed keeps its
// last heartbeat as its end, so its measured time never overstates.
export const userSessions = sqliteTable("user_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull(),
  name: text("name").notNull(),
  startedAt: integer("started_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  lastSeenAt: integer("last_seen_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  endedAt: integer("ended_at", { mode: "timestamp_ms" }),
});

// Per-user, per-day active time, in seconds. Each heartbeat adds the
// (capped) seconds since the previous heartbeat to the row for the
// student's own local day, as reported by their browser — so the admin
// can answer "ye user din ma kitna time active rahata ha", per day.
export const userDailyActivity = sqliteTable(
  "user_daily_activity",
  {
    username: text("username").notNull(),
    day: text("day").notNull(),
    activeSeconds: integer("active_seconds").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.username, t.day] })],
);

// Supabase setup Faiz asked for (2026-12-04: "ab supabase bana k bad
// ma bajo ga pher set kar na" — he will create a Supabase project and
// send its details later, then it will be set). Until then this table
// holds at most ONE row (id = 1) with the Project URL + anon key the
// admin pastes in the Admin Portal's Supabase Setup panel, so the
// details are saved and ready. Saving details does NOT switch the
// database engine — the app keeps using its own database until the
// connection is verified and sync is wired in a later edit.
export const supabaseConfig = sqliteTable("supabase_config", {
  id: integer("id").primaryKey(),
  projectUrl: text("project_url"),
  anonKey: text("anon_key"),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  // Last profile-sync result (Faiz sent his Supabase project details
  // on 2026-12-07 and asked for the profiles to be stored/synced
  // there too): when the syncProfilesToSupabase action last ran, how
  // many student profiles it upserted into the project's
  // stc_students table, and its status ("synced", "table-missing",
  // "rls-denied", "unreachable", "error", "not-configured"). The app
  // database stays the working database; Supabase holds a synced
  // backup copy of the registrar.
  lastSyncAt: integer("last_sync_at", { mode: "timestamp_ms" }),
  lastSyncCount: integer("last_sync_count"),
  lastSyncStatus: text("last_sync_status"),
});
